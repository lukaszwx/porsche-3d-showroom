"use client";

import type React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Center, Environment, OrbitControls, useGLTF } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import gsap from "gsap";
import { Settings } from "lucide-react";

type PaintPreset = { name: string; hex: string };

const PAINTS: PaintPreset[] = [
    { name: "Guards Red", hex: "#B4001A" },
    { name: "Racing Yellow", hex: "#F3C300" },
    { name: "Carrara White", hex: "#F2F2F2" },
    { name: "Jet Black", hex: "#0B0B0C" },
    { name: "GT Silver", hex: "#B9BCC2" },
    { name: "Miami Blue", hex: "#00B7D6" },
];

const WHEEL_FINISH = [
    { name: "Silver", hex: "#B9BCC2", metalness: 0.9, roughness: 0.25 },
    { name: "Satin Black", hex: "#0B0B0C", metalness: 0.7, roughness: 0.45 },
    { name: "Gunmetal", hex: "#5F6670", metalness: 0.85, roughness: 0.35 },
] as const;

type TabKey = "paint" | "wheels" | "details";

// ---------- helpers ----------
function clamp(n: number, min: number, max: number) {
    return Math.min(max, Math.max(min, n));
}

function slugify(input: string) {
    return input.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9\-]/g, "");
}

// color URL
function paintToSlug(p: PaintPreset) {
    return slugify(p.name);
}
function slugToPaintHex(slug: string | null) {
    if (!slug) return PAINTS[0].hex;
    const s = slugify(slug);

    const byName = PAINTS.find((p) => paintToSlug(p) === s);
    if (byName) return byName.hex;

    const byHex = PAINTS.find((p) => p.hex.toLowerCase() === s.toLowerCase());
    return byHex?.hex ?? PAINTS[0].hex;
}

// wheels URL
function wheelToSlug(idx: number) {
    const safe = clamp(idx, 0, WHEEL_FINISH.length - 1);
    return slugify(WHEEL_FINISH[safe].name);
}
function slugToWheelIndex(slug: string | null) {
    if (!slug) return 0;
    const s = slugify(slug);
    const idx = WHEEL_FINISH.findIndex((w) => slugify(w.name) === s);
    return idx >= 0 ? idx : 0;
}

// ---------- paint rules ----------
function isForbiddenMaterial(matName: string) {
    const n = (matName || "").toLowerCase();
    const forbidden = [
        "glass",
        "window",
        "windshield",
        "chrome",
        "metal",
        "rim",
        "wheel",
        "tire",
        "tyre",
        "rubber",
        "plastic",
        "interior",
        "seat",
        "leather",
        "light",
        "lamp",
        "headlight",
        "taillight",
        "emissive",
        "carbon",
        "brake",
        "caliper",
    ];
    return forbidden.some((k) => n.includes(k));
}

function looksPaintableMaterial(matName: string) {
    const n = (matName || "").toLowerCase();
    const paintHints = ["paint", "body", "carbody", "exterior", "coach", "shell"];
    return paintHints.some((k) => n.includes(k));
}

// ---------- type helpers ----------
type NamedMaterial = THREE.Material & { name?: string };

type AnyMesh = THREE.Mesh<THREE.BufferGeometry, THREE.Material | THREE.Material[]>;

function isMesh(obj: THREE.Object3D): obj is AnyMesh {
    // mais confiável que instanceof no build
    return (obj as any)?.isMesh === true;
}

function materialName(m: THREE.Material | undefined | null) {
    return ((m as NamedMaterial | null)?.name ?? "").trim();
}

// ---------- model ----------
function Model({
                   url,
                   paintHex,
                   wheelFinishIndex,
               }: {
    url: string;
    paintHex: string;
    wheelFinishIndex: number;
}) {
    const gltf = useGLTF(url);
    const root = gltf.scene;

    // ---- PAINT materials ----
    const paintMaterials = useMemo(() => {
        const mats = new Set<THREE.MeshStandardMaterial>();

        // 1) tenta achar materiais "pintáveis" por nome
        root.traverse((obj) => {
            if (!isMesh(obj)) return;

            const mesh = obj;
            const mat = mesh.material;
            const list = Array.isArray(mat) ? mat : [mat];

            list.forEach((m) => {
                if (!m) return;

                const mm = m as THREE.MeshStandardMaterial;
                const name = (mm.name || "").trim();

                if (name && !isForbiddenMaterial(name) && looksPaintableMaterial(name)) {
                    mats.add(mm);
                }
            });
        });

        // 2) fallback: pinta o maior mesh não proibido
        if (mats.size === 0) {
            // ✅ wrapper tipado (impede "let x = null" virar x:null -> never)
            const pick: { current: AnyMesh | null; volume: number } = {
                current: null,
                volume: -1,
            };

            root.traverse((obj) => {
                if (!isMesh(obj)) return;

                const mesh = obj;
                const mat = mesh.material;
                const list = Array.isArray(mat) ? mat : [mat];

                const hasForbidden = list.some((m) => isForbiddenMaterial(materialName(m)));
                if (hasForbidden) return;

                const geo = mesh.geometry;
                if (!geo) return;

                geo.computeBoundingBox();
                const bb = geo.boundingBox;
                if (!bb) return;

                const size = new THREE.Vector3();
                bb.getSize(size);
                const vol = size.x * size.y * size.z;

                if (vol > pick.volume) {
                    pick.volume = vol;
                    pick.current = mesh;
                }
            });

            if (pick.current) {
                const mat = pick.current.material; // ✅ aqui não vira never
                const list = Array.isArray(mat) ? mat : [mat];
                list.forEach((m) => {
                    if (!m) return;
                    mats.add(m as unknown as THREE.MeshStandardMaterial);
                });
            }
        }

        return Array.from(mats);
    }, [root]);

    useEffect(() => {
        const c = new THREE.Color(paintHex);
        paintMaterials.forEach((m) => {
            m.color = c;
            if (typeof m.metalness === "number") m.metalness = Math.min(Math.max(m.metalness, 0.25), 0.85);
            if (typeof m.roughness === "number") m.roughness = Math.min(Math.max(m.roughness, 0.15), 0.55);
            m.needsUpdate = true;
        });
    }, [paintHex, paintMaterials]);

    // ---- WHEELS finish: alvo "silver" nas rodas Cylinder000/001 ----
    const wheelRimMaterials = useMemo(() => {
        const mats: THREE.MeshStandardMaterial[] = [];

        root.traverse((obj) => {
            if (!isMesh(obj)) return;

            const mesh = obj;
            const isWheelMesh = mesh.name.startsWith("Cylinder000") || mesh.name.startsWith("Cylinder001");
            if (!isWheelMesh) return;

            const mat = mesh.material;
            const list = Array.isArray(mat) ? mat : [mat];

            list.forEach((m, idx) => {
                if (!m) return;

                const mm = m as THREE.MeshStandardMaterial;
                if ((mm.name || "").toLowerCase() === "silver") {
                    const cloned = mm.clone();
                    cloned.name = `${mm.name}_wheel_clone_${mesh.name}_${idx}`;

                    if (Array.isArray(mesh.material)) {
                        const next = [...mesh.material];
                        next[idx] = cloned as any;
                        mesh.material = next as any;
                    } else {
                        mesh.material = cloned as any;
                    }

                    mats.push(cloned);
                }
            });
        });

        return mats;
    }, [root]);

    useEffect(() => {
        const preset = WHEEL_FINISH[clamp(wheelFinishIndex, 0, WHEEL_FINISH.length - 1)];
        const c = new THREE.Color(preset.hex);
        wheelRimMaterials.forEach((m) => {
            m.color = c;
            m.metalness = preset.metalness;
            m.roughness = preset.roughness;
            m.needsUpdate = true;
        });
    }, [wheelFinishIndex, wheelRimMaterials]);

    return (
        <Center>
            <primitive object={root} scale={0.8} />
        </Center>
    );
}

function TabButton({
                       active,
                       onClick,
                       children,
                   }: {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
}) {
    return (
        <button
            onClick={onClick}
            className={`px-3 py-2 rounded-xl text-sm border transition ${
                active
                    ? "border-white bg-white text-neutral-950"
                    : "border-white/20 bg-white/5 text-white hover:border-white/60"
            }`}
        >
            {children}
        </button>
    );
}

export default function CarModelViewer({ modelUrl }: { modelUrl: string }) {
    const controlsRef = useRef<OrbitControlsImpl | null>(null);

    const uiRef = useRef<HTMLDivElement | null>(null);
    const stageRef = useRef<HTMLDivElement | null>(null);

    // mobile detect
    const [isMobile, setIsMobile] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia("(max-width: 768px)");
        const apply = () => setIsMobile(mq.matches);
        apply();
        mq.addEventListener?.("change", apply);
        return () => mq.removeEventListener?.("change", apply);
    }, []);

    // URL hooks
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const initialPaint = useMemo(() => slugToPaintHex(searchParams.get("color")), [searchParams]);
    const initialWheels = useMemo(() => slugToWheelIndex(searchParams.get("wheels")), [searchParams]);

    const [paintHex, setPaintHex] = useState<string>(initialPaint);
    const [wheelFinishIndex, setWheelFinishIndex] = useState<number>(initialWheels);

    const [tab, setTab] = useState<TabKey>("paint");

    // performance: pause autoRotate on background tab
    const [autoRotate, setAutoRotate] = useState(true);
    useEffect(() => {
        const onVis = () => setAutoRotate(!document.hidden);
        document.addEventListener("visibilitychange", onVis);
        return () => document.removeEventListener("visibilitychange", onVis);
    }, []);

    // preload GLB
    useEffect(() => {
        if (modelUrl) useGLTF.preload(modelUrl);
    }, [modelUrl]);

    // URL -> state
    useEffect(() => {
        setPaintHex(slugToPaintHex(searchParams.get("color")));
        setWheelFinishIndex(slugToWheelIndex(searchParams.get("wheels")));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams]);

    // state -> URL
    useEffect(() => {
        const sp = new URLSearchParams(searchParams.toString());

        const selectedPaint =
            PAINTS.find((p) => p.hex.toLowerCase() === paintHex.toLowerCase()) ?? PAINTS[0];
        const nextColor = paintToSlug(selectedPaint);
        const nextWheels = wheelToSlug(wheelFinishIndex);

        const changed = sp.get("color") !== nextColor || sp.get("wheels") !== nextWheels;
        if (changed) {
            sp.set("color", nextColor);
            sp.set("wheels", nextWheels);
            router.replace(`${pathname}?${sp.toString()}`, { scroll: false });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [paintHex, wheelFinishIndex]);

    // GSAP: animate stage + panel
    useEffect(() => {
        if (stageRef.current) {
            gsap.fromTo(
                stageRef.current,
                { opacity: 0, scale: 0.985 },
                { opacity: 1, scale: 1, duration: 0.7, ease: "power3.out" }
            );
        }
        if (uiRef.current) {
            gsap.fromTo(uiRef.current, { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: "power3.out" });
        }
    }, []);

    // hide UI when interacting with the car (desktop)
    const hideTimer = useRef<number | null>(null);
    const [uiHidden, setUiHidden] = useState(false);

    function showUI() {
        setUiHidden(false);
        if (hideTimer.current) window.clearTimeout(hideTimer.current);
    }
    function hideUI() {
        setUiHidden(true);
        if (hideTimer.current) window.clearTimeout(hideTimer.current);
    }
    function scheduleHide(ms = 900) {
        if (hideTimer.current) window.clearTimeout(hideTimer.current);
        hideTimer.current = window.setTimeout(() => setUiHidden(true), ms);
    }

    useEffect(() => {
        if (isMobile) return;
        if (!uiRef.current) return;
        gsap.to(uiRef.current, {
            y: uiHidden ? -8 : 0,
            opacity: uiHidden ? 0 : 1,
            duration: 0.2,
            ease: "power2.out",
            pointerEvents: uiHidden ? "none" : "auto",
        });
    }, [uiHidden, isMobile]);

    useEffect(() => {
        return () => {
            if (hideTimer.current) window.clearTimeout(hideTimer.current);
        };
    }, []);

    function resetView() {
        controlsRef.current?.reset();
        if (!isMobile) {
            showUI();
            scheduleHide(1400);
        }
    }

    const TabsBar = (
        <div className="flex gap-2 flex-wrap">
            <TabButton active={tab === "paint"} onClick={() => setTab("paint")}>
                Paint
            </TabButton>
            <TabButton active={tab === "wheels"} onClick={() => setTab("wheels")}>
                Wheels
            </TabButton>
            <TabButton active={tab === "details"} onClick={() => setTab("details")}>
                Details
            </TabButton>
        </div>
    );

    const PaintPanel = (
        <div className="rounded-2xl border border-white/10 bg-black/50 backdrop-blur p-3">
            <p className="text-xs text-white/70 mb-2">Paint</p>
            <div className="flex flex-wrap gap-2">
                {PAINTS.map((p) => {
                    const active = p.hex.toLowerCase() === paintHex.toLowerCase();
                    return (
                        <button
                            key={p.name}
                            onClick={() => {
                                setPaintHex(p.hex);
                                if (!isMobile) {
                                    showUI();
                                    scheduleHide(1000);
                                }
                            }}
                            title={p.name}
                            className={`h-8 w-8 rounded-full border transition ${
                                active ? "border-white" : "border-white/20 hover:border-white/60"
                            }`}
                            style={{ backgroundColor: p.hex }}
                        />
                    );
                })}
            </div>
            <p className="mt-2 text-[11px] text-white/60">
                {PAINTS.find((p) => p.hex.toLowerCase() === paintHex.toLowerCase())?.name ?? paintHex}
            </p>
        </div>
    );

    const WheelsPanel = (
        <div className="rounded-2xl border border-white/10 bg-black/50 backdrop-blur p-3">
            <p className="text-xs text-white/70 mb-2">Wheels</p>
            <div className="flex gap-2 flex-wrap">
                {WHEEL_FINISH.map((w, idx) => {
                    const active = idx === wheelFinishIndex;
                    return (
                        <button
                            key={w.name}
                            onClick={() => {
                                setWheelFinishIndex(idx);
                                if (!isMobile) {
                                    showUI();
                                    scheduleHide(1000);
                                }
                            }}
                            className={`px-3 py-2 rounded-xl text-sm border transition ${
                                active
                                    ? "border-white bg-white text-neutral-950"
                                    : "border-white/20 bg-white/5 text-white hover:border-white/60"
                            }`}
                        >
                            {w.name}
                        </button>
                    );
                })}
            </div>
        </div>
    );

    const DetailsPanel = (
        <div className="rounded-2xl border border-white/10 bg-black/50 backdrop-blur p-3">
            <p className="text-xs text-white/70 mb-1">Details</p>
            <p className="text-sm text-white/70 leading-relaxed">Coming soon: calipers, decals, lights, interiors.</p>

            <div className="mt-3">
                <button
                    onClick={resetView}
                    className="px-3 py-2 rounded-xl text-sm border border-white/20 bg-white/5 text-white hover:border-white/60 transition"
                >
                    Reset view
                </button>
            </div>
        </div>
    );

    const ActivePanel = tab === "paint" ? PaintPanel : tab === "wheels" ? WheelsPanel : DetailsPanel;

    return (
        <div className="w-full h-full relative" ref={stageRef}>
            {!isMobile && (
                <>
                    {uiHidden && (
                        <button
                            onClick={() => {
                                showUI();
                                scheduleHide(1400);
                            }}
                            className="absolute top-4 right-4 z-10 rounded-full border border-white/20 bg-black/60 p-3 text-white backdrop-blur hover:bg-black/80 transition"
                            aria-label="Open configurator"
                            title="Open configurator"
                        >
                            <Settings size={18} strokeWidth={1.8} />
                        </button>
                    )}

                    <div ref={uiRef} className="absolute right-4 top-4 z-10 flex flex-col gap-3 w-[260px]">
                        <button
                            onClick={resetView}
                            className="rounded-2xl border border-white/10 bg-black/50 px-4 py-2 text-sm text-white backdrop-blur hover:bg-black/70 transition"
                        >
                            Reset view
                        </button>

                        <div className="rounded-2xl border border-white/10 bg-black/50 backdrop-blur p-3">{TabsBar}</div>

                        {ActivePanel}
                    </div>
                </>
            )}

            {isMobile && (
                <div className="absolute left-3 right-3 bottom-3 z-20">
                    <div className="rounded-3xl border border-white/10 bg-black/55 backdrop-blur-xl p-4">
                        <div className="flex items-center gap-2 mb-3 text-white/85">
                            <Settings size={18} strokeWidth={1.8} />
                            <span className="text-sm">Configurator</span>
                        </div>
                        {TabsBar}
                        <div className="mt-3">{ActivePanel}</div>
                    </div>
                </div>
            )}

            <div
                className="absolute inset-0"
                onPointerDown={() => {
                    if (!isMobile) hideUI();
                }}
                onPointerUp={() => {
                    if (!isMobile) scheduleHide(900);
                }}
                onWheel={() => {
                    if (!isMobile) {
                        hideUI();
                        scheduleHide(900);
                    }
                }}
            >
                <Canvas
                    camera={{ position: [0, 1, 3], fov: 40 }}
                    dpr={[1, 1.25]}
                    gl={{ antialias: true, powerPreference: "high-performance" }}
                >
                    <ambientLight intensity={0.45} />
                    <directionalLight position={[5, 6, 5]} intensity={1.1} />

                    <Suspense fallback={null}>
                        <Environment preset="city" />

                        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, 0]}>
                            <planeGeometry args={[20, 20]} />
                            <meshStandardMaterial color="#050505" roughness={0.9} metalness={0.1} />
                        </mesh>

                        <Model url={modelUrl} paintHex={paintHex} wheelFinishIndex={wheelFinishIndex} />
                    </Suspense>

                    <OrbitControls
                        ref={controlsRef}
                        enableDamping
                        dampingFactor={0.05}
                        rotateSpeed={0.6}
                        zoomSpeed={0.8}
                        autoRotate={autoRotate}
                        autoRotateSpeed={0.35}
                        enablePan={false}
                        minDistance={2.2}
                        maxDistance={5}
                        minPolarAngle={Math.PI / 2.2}
                        maxPolarAngle={Math.PI / 2.05}
                    />
                </Canvas>
            </div>
        </div>
    );
}
