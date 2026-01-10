"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  AccumulativeShadows,
  Center,
  Environment,
  MeshReflectorMaterial,
  OrbitControls,
  RandomizedLight,
  useGLTF,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import gsap from "gsap";

type PaintPreset = { name: string; hex: string };

// Paleta “Porsche-like”
const PAINTS: PaintPreset[] = [
  { name: "Guards Red", hex: "#B4001A" },
  { name: "Racing Yellow", hex: "#F3C300" },
  { name: "Carrara White", hex: "#F2F2F2" },
  { name: "Jet Black", hex: "#0B0B0C" },
  { name: "GT Silver", hex: "#B9BCC2" },
  { name: "Miami Blue", hex: "#00B7D6" },
];

// ---------- URL helpers ----------
function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-]/g, "");
}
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
// -------------------------------

function ReflectiveFloor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.95, 0]}>
      <planeGeometry args={[30, 30]} />
      <MeshReflectorMaterial
        blur={[300, 100]}
        resolution={1024}
        mixBlur={1}
        mixStrength={20}
        roughness={0.9}
        depthScale={1}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#050505"
        metalness={0.15}
      />
    </mesh>
  );
}

/**
 * Regras para NÃO pintar (vidro, pneus, rodas, faróis etc.)
 * Baseado nos nomes que você logou: window, glass, lights, rubber, silver, plastic...
 */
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
    "lights",
    "lamp",
    "headlight",
    "taillight",
    "emissive",
    "carbon",
    "brake",
    "caliper",
    "silver",
    "logo",
    "license",
    "full_black",
    "tex_shiny",
  ];
  return forbidden.some((k) => n.includes(k));
}

/**
 * Regras para material “pintável”
 * No seu modelo existe material "paint" e "coat" (ótimo)
 */
function looksPaintableMaterial(matName: string) {
  const n = (matName || "").toLowerCase();
  const paintHints = ["paint", "body", "carbody", "exterior", "coach", "shell", "coat"];
  return paintHints.some((k) => n.includes(k));
}

function Model({ url, paintHex }: { url: string; paintHex: string }) {
  const gltf = useGLTF(url);
  const root = gltf.scene;

  // materiais pintáveis (cache)
  const paintMaterials = useMemo(() => {
    const mats = new Set<THREE.MeshStandardMaterial>();
    const candidatesByHint = new Set<THREE.MeshStandardMaterial>();

    // 1) pelo nome (ideal)
    root.traverse((obj: THREE.Object3D) => {
      if (!("isMesh" in (obj as any)) || !(obj as any).isMesh) return;
      const mesh = obj as THREE.Mesh<THREE.BufferGeometry, THREE.Material | THREE.Material[]>;

      const material = mesh.material;
      const list = Array.isArray(material) ? material : [material];

      for (const m of list) {
        if (!m) continue;

        const mm = m as THREE.MeshStandardMaterial;
        const name = (mm.name || "").trim();

        if (!name) continue;
        if (isForbiddenMaterial(name)) continue;

        // se parece pintável, guarda
        if (looksPaintableMaterial(name)) {
          candidatesByHint.add(mm);
        }
      }
    });

    // se achou por hint, usa isso
    if (candidatesByHint.size > 0) {
      candidatesByHint.forEach((m) => mats.add(m));
      return Array.from(mats);
    }

    // 2) fallback: pinta só o maior mesh “não proibido”
    // (TIPAGEM explícita pra não dar "never" no build da Vercel)
    let biggestMesh:
      | THREE.Mesh<THREE.BufferGeometry, THREE.Material | THREE.Material[]>
      | null = null;
    let biggestVolume = -1;

    root.traverse((obj: THREE.Object3D) => {
      if (!("isMesh" in (obj as any)) || !(obj as any).isMesh) return;

      const mesh = obj as THREE.Mesh<THREE.BufferGeometry, THREE.Material | THREE.Material[]>;

      const material = mesh.material;
      const list = Array.isArray(material) ? material : [material];

      const hasForbidden = list.some((m) =>
        isForbiddenMaterial(((m as any)?.name || "").toLowerCase())
      );
      if (hasForbidden) return;

      const geo = mesh.geometry;
      if (!geo) return;

      // bounding box (aprox)
      geo.computeBoundingBox();
      const bb = geo.boundingBox;
      if (!bb) return;

      const size = new THREE.Vector3();
      bb.getSize(size);
      const vol = size.x * size.y * size.z;

      if (vol > biggestVolume) {
        biggestVolume = vol;
        biggestMesh = mesh;
      }
    });

    if (biggestMesh) {
      const material = biggestMesh.material;
      const list = Array.isArray(material) ? material : [material];
      list.forEach((m) => {
        if (m) mats.add(m as unknown as THREE.MeshStandardMaterial);
      });
    }

    return Array.from(mats);
  }, [root]);

  // aplica cor quando paintHex mudar
  useEffect(() => {
    const color = new THREE.Color(paintHex);
    paintMaterials.forEach((m) => {
      // preserva “pintura automotiva”
      (m as any).color = color;

      if (typeof (m as any).metalness === "number") {
        (m as any).metalness = THREE.MathUtils.clamp((m as any).metalness, 0.25, 0.9);
      }
      if (typeof (m as any).roughness === "number") {
        (m as any).roughness = THREE.MathUtils.clamp((m as any).roughness, 0.12, 0.6);
      }

      (m as any).needsUpdate = true;
    });
  }, [paintHex, paintMaterials]);

  return (
    <Center>
      <primitive object={root} scale={0.8} />
    </Center>
  );
}

export default function CarModelViewer({ modelUrl }: { modelUrl: string }) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  // GSAP refs
  const uiRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  // URL hooks
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialFromUrl = useMemo(
    () => slugToPaintHex(searchParams.get("color")),
    [searchParams]
  );

  const [paintHex, setPaintHex] = useState<string>(initialFromUrl);

  // performance: pausar autoRotate quando aba perde foco
  const [autoRotate, setAutoRotate] = useState(true);
  useEffect(() => {
    const onVis = () => setAutoRotate(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // preload do GLB
  useEffect(() => {
    if (modelUrl) useGLTF.preload(modelUrl);
  }, [modelUrl]);

  // se alguém alterar URL manualmente, aplica cor
  useEffect(() => {
    setPaintHex(slugToPaintHex(searchParams.get("color")));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  // quando mudar cor via UI, atualiza URL (sem reload)
  useEffect(() => {
    const sp = new URLSearchParams(searchParams.toString());
    const current = sp.get("color");

    const selected =
      PAINTS.find((p) => p.hex.toLowerCase() === paintHex.toLowerCase()) ?? PAINTS[0];
    const next = paintToSlug(selected);

    if (current !== next) {
      sp.set("color", next);
      router.replace(`${pathname}?${sp.toString()}`, { scroll: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paintHex]);

  // GSAP: anima entrada UI + stage
  useEffect(() => {
    if (uiRef.current) {
      gsap.fromTo(
        uiRef.current,
        { y: -12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" }
      );
    }
    if (stageRef.current) {
      gsap.fromTo(
        stageRef.current,
        { opacity: 0, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.7, ease: "power3.out" }
      );
    }
  }, []);

  // GSAP: micro “pulse” no swatch ativo
  useEffect(() => {
    gsap.fromTo(
      ".paint-swatch-active",
      { scale: 0.85 },
      { scale: 1, duration: 0.25, ease: "power2.out" }
    );
  }, [paintHex]);

  function resetView() {
    controlsRef.current?.reset();
  }

  return (
    <div className="w-full h-full relative" ref={stageRef}>
      {/* UI */}
      <div ref={uiRef} className="absolute right-4 top-4 z-10 flex flex-col gap-3">
        <button
          onClick={resetView}
          className="rounded-2xl border border-white/10 bg-black/50 px-4 py-2 text-sm text-white backdrop-blur hover:bg-black/70 transition"
        >
          Reset view
        </button>

        <div className="rounded-2xl border border-white/10 bg-black/50 backdrop-blur p-3">
          <p className="text-xs text-white/70 mb-2">Paint</p>
          <div className="flex flex-wrap gap-2">
            {PAINTS.map((p) => {
              const active = p.hex.toLowerCase() === paintHex.toLowerCase();
              return (
                <button
                  key={p.name}
                  onClick={() => setPaintHex(p.hex)}
                  title={p.name}
                  className={`h-7 w-7 rounded-full border transition ${
                    active
                      ? "border-white paint-swatch-active"
                      : "border-white/20 hover:border-white/60"
                  }`}
                  style={{ backgroundColor: p.hex }}
                />
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-white/60">
            {PAINTS.find((p) => p.hex.toLowerCase() === paintHex.toLowerCase())?.name ??
              paintHex}
          </p>
        </div>
      </div>

      <Canvas dpr={[1, 1.75]} camera={{ position: [0, 1, 3], fov: 40 }}>
        <ambientLight intensity={0.25} />

        <Suspense fallback={null}>
          <Environment preset="studio" />
          <ReflectiveFloor />

          <Model url={modelUrl} paintHex={paintHex} />

          {/* Sombra premium sem flicker */}
          <AccumulativeShadows
            position={[0, -0.9, 0]}
            temporal
            frames={80}
            alphaTest={0.9}
            opacity={0.45}
            scale={12}
          >
            <RandomizedLight amount={8} radius={4} intensity={1.2} position={[5, 8, 5]} />
          </AccumulativeShadows>
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          enableDamping
          dampingFactor={0.08}
          autoRotate={autoRotate}
          autoRotateSpeed={0.5}
          enablePan={false}
          minDistance={2}
          maxDistance={6}
          minPolarAngle={Math.PI / 2.15}
          maxPolarAngle={Math.PI / 2.02}
        />
      </Canvas>
    </div>
  );
}
