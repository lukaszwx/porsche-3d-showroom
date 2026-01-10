import ViewerBlock from "@/components/ViewerBlock";
import Link from "next/link";
import Image from "next/image";

const models = [
    {
        name: "911 Carrera",
        tagline: "O clássico. Refinado.",
        specs: ["0–100 km/h: 4.2s", "Potência: 385 hp", "Tração: RWD"],
        href: "/cars/911",
        cta: "Configurar",
    },
    {
        name: "911 GT3",
        tagline: "Precisão de pista. Sem filtro.",
        specs: ["0–100 km/h: 3.4s", "Potência: 510 hp", "Tração: RWD"],
        href: "/cars/gt3",
        cta: "Ver em 3D",
    },
    {
        name: "Taycan",
        tagline: "Elétrico. Instantâneo.",
        specs: ["0–100 km/h: 3.2s", "Potência: 590 hp", "Tração: AWD"],
        href: "/cars/taycan",
        cta: "Explorar",
    },
];

export default function Home() {
    return (
        <main className="min-h-screen bg-neutral-950 text-white">
            {/* NAVBAR */}
            <header className="sticky top-0 z-50 border-b border-white/10 bg-neutral-950/70 backdrop-blur">
                <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
                    {/* Left: Brand */}
                    <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl border border-white/10 bg-white/5 grid place-items-center overflow-hidden">
                            <Image
                                src="/logo/porsche.svg"
                                alt="Porsche"
                                width={26}
                                height={26}
                                className="opacity-90"
                                priority
                            />
                        </div>

                        <div className="leading-tight">
                            <p className="text-sm font-semibold tracking-wide">Porsche</p>
                            <p className="text-xs text-white/60">Showroom</p>
                        </div>
                    </div>

                    {/* Middle: Nav */}
                    <nav className="hidden md:flex items-center gap-6 text-sm text-white/70">
                        <a className="hover:text-white transition" href="#models">
                            Modelos
                        </a>
                        <a className="hover:text-white transition" href="#experience">
                            Experiência
                        </a>
                        <a className="hover:text-white transition" href="#specs">
                            Especificações
                        </a>
                    </nav>

                    {/* Right: CTA */}
                    <div className="flex items-center gap-2">
                        <a
                            href="#models"
                            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm hover:bg-white/10 transition"
                        >
                            Ver modelos
                        </a>
                    </div>
                </div>
            </header>

            {/* HERO */}
            <section className="mx-auto max-w-6xl px-4 pt-10 pb-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
                    <div className="flex flex-col justify-center">
                        <p className="text-xs tracking-[0.25em] text-white/60">
                            PORSCHE • 911 • SHOWROOM
                        </p>

                        <h1 className="mt-3 text-4xl md:text-5xl font-semibold leading-tight">
                            911.
                            <span className="text-white/70"> Presença em qualquer ângulo.</span>
                        </h1>

                        <p className="mt-4 text-white/60 max-w-xl">
                            Um olhar mais perto. Sem pressa. Sem distrações.
                        </p>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <a
                                href="#models"
                                className="rounded-2xl bg-white text-neutral-950 px-5 py-3 text-sm font-semibold hover:bg-white/90 transition"
                            >
                                Explorar
                            </a>
                            <a
                                href="#experience"
                                className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm hover:bg-white/10 transition"
                            >
                                Como funciona
                            </a>
                        </div>

                        <div className="mt-8 grid grid-cols-3 gap-3 max-w-md">
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                                <p className="text-xs text-white/60">Destaque</p>
                                <p className="text-sm font-semibold">Carroceria</p>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                                <p className="text-xs text-white/60">Detalhe</p>
                                <p className="text-sm font-semibold">Rodas</p>
                            </div>
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
                                <p className="text-xs text-white/60">Ambiente</p>
                                <p className="text-sm font-semibold">Estúdio</p>
                            </div>
                        </div>
                    </div>

                    {/* 3D VIEWER CARD */}
                    <div className="rounded-3xl border border-white/10 bg-white/5 overflow-hidden">
                        <div className="px-5 py-4 flex items-center justify-between border-b border-white/10">
                            <div>
                                <p className="text-sm font-semibold">911</p>
                                <p className="text-xs text-white/60">Pintura • Rodas • Visão</p>
                            </div>
                            <div className="text-xs text-white/60">Arraste • Scroll</div>
                        </div>

                        <div className="h-[55vh] min-h-[420px]">
                            {/* ✅ Carregado somente no client (sem quebrar prerender da Vercel) */}
                            <ViewerBlock />
                        </div>

                        <div className="px-5 py-4 border-t border-white/10 flex flex-wrap gap-2">
              <span className="text-xs rounded-full border border-white/10 bg-white/5 px-3 py-1">
                pintura
              </span>
                            <span className="text-xs rounded-full border border-white/10 bg-white/5 px-3 py-1">
                rodas
              </span>
                            <span className="text-xs rounded-full border border-white/10 bg-white/5 px-3 py-1">
                recenter
              </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* 911 – ESPECIFICAÇÕES */}
            <section id="specs" className="mx-auto max-w-6xl px-4 py-10">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6 md:p-8">
                    <h2 className="text-2xl md:text-3xl font-semibold">
                        911 — Dados principais
                    </h2>

                    <p className="mt-3 text-white/60 max-w-3xl">
                        Números que definem o comportamento do modelo.
                    </p>

                    <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                        {[
                            { k: "Arquitetura", v: "Motor boxer, traseiro" },
                            { k: "Tração", v: "Traseira (RWD)" },
                            { k: "0–100 km/h", v: "4.2 s" },
                            { k: "Velocidade máx.", v: "293 km/h" },
                        ].map((i) => (
                            <div
                                key={i.k}
                                className="rounded-2xl border border-white/10 bg-neutral-950/40 p-5"
                            >
                                <p className="text-xs text-white/60">{i.k}</p>
                                <p className="mt-1 text-sm font-semibold">{i.v}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* EXPERIENCE */}
            <section id="experience" className="mx-auto max-w-6xl px-4 py-10">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-6 md:p-8">
                    <h2 className="text-2xl md:text-3xl font-semibold">
                        Pensado para observar cada detalhe
                    </h2>

                    <p className="mt-3 text-white/60 max-w-3xl">
                        Controles simples e resposta suave para focar no essencial:
                        proporção, superfície e luz. A interface sai do caminho quando
                        você interage.
                    </p>

                    <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="rounded-2xl border border-white/10 bg-neutral-950/40 p-5">
                            <p className="text-sm font-semibold">Giro</p>
                            <p className="mt-1 text-sm text-white/60">
                                Rotação estável, com ângulo controlado.
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-neutral-950/40 p-5">
                            <p className="text-sm font-semibold">Zoom</p>
                            <p className="mt-1 text-sm text-white/60">
                                Aproximação precisa, sem perder o enquadramento.
                            </p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-neutral-950/40 p-5">
                            <p className="text-sm font-semibold">Interface</p>
                            <p className="mt-1 text-sm text-white/60">
                                Discreta. Quando você mexe, ela some.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* MODELS */}
            <section id="models" className="mx-auto max-w-6xl px-4 pb-14 pt-2">
                <div className="flex items-end justify-between gap-4">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-semibold">Modelos</h2>
                        <p className="mt-2 text-white/60">
                            Escolha um modelo e entre no configurador.
                        </p>
                    </div>
                    <a
                        href="#specs"
                        className="text-sm text-white/70 hover:text-white transition"
                    >
                        ver especificações →
                    </a>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                    {models.map((m) => (
                        <div
                            key={m.name}
                            className="rounded-3xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 transition"
                        >
                            <p className="text-xs tracking-[0.25em] text-white/60">PORSCHE</p>
                            <h3 className="mt-2 text-xl font-semibold">{m.name}</h3>
                            <p className="mt-2 text-sm text-white/60">{m.tagline}</p>

                            <ul className="mt-4 space-y-2 text-sm text-white/70">
                                {m.specs.map((s) => (
                                    <li key={s} className="flex items-center gap-2">
                                        <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
                                        {s}
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-6 flex items-center gap-3">
                                <Link
                                    href={m.href}
                                    className="rounded-2xl bg-white text-neutral-950 px-4 py-2 text-sm font-semibold hover:bg-white/90 transition"
                                >
                                    {m.cta}
                                </Link>
                                <button className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 transition">
                                    Salvar
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* FOOTER */}
            <footer className="border-t border-white/10">
                <div className="mx-auto max-w-6xl px-4 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-sm text-white/60">
                    <p>© {new Date().getFullYear()} Lucas Neves</p>
                    <div className="flex items-center gap-4">
                        <a className="hover:text-white transition" href="#models">
                            Modelos
                        </a>
                        <a className="hover:text-white transition" href="#experience">
                            Experiência
                        </a>
                        <a className="hover:text-white transition" href="#specs">
                            Especificações
                        </a>
                    </div>
                </div>
            </footer>
        </main>
    );
}
