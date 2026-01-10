import Link from "next/link";
import CarModelViewer from "@/components/CarModelViewer";
import { cars, getCar } from "@/lib/cars";
import { notFound } from "next/navigation";

export function generateStaticParams() {
    return cars.map((c) => ({ model: c.slug }));
}

export default function CarPage({ params }: { params: { model: string } }) {
    const car = getCar(params.model);
    if (!car) return notFound();

    return (
        <main className="min-h-screen bg-neutral-950 text-white">
            <header className="sticky top-0 z-50 border-b border-white/10 bg-neutral-950/70 backdrop-blur">
                <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
                    <Link href="/" className="text-sm text-white/70 hover:text-white transition">
                        ← Voltar
                    </Link>
                    <div className="text-sm text-white/60">Porsche 3D Showroom</div>
                </div>
            </header>

            <section className="mx-auto max-w-6xl px-4 py-10 grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    <p className="text-xs tracking-[0.25em] text-white/60">MODELO</p>
                    <h1 className="mt-3 text-4xl font-semibold">{car.name}</h1>
                    <p className="mt-3 text-white/60">{car.tagline}</p>

                    <div className="mt-6 grid grid-cols-2 gap-3">
                        {car.specs.map((s) => (
                            <div key={s.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                                <p className="text-xs text-white/60">{s.label}</p>
                                <p className="mt-1 text-sm font-semibold">{s.value}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 flex gap-3">
                        <a
                            href="#viewer"
                            className="rounded-2xl bg-white text-neutral-950 px-5 py-3 text-sm font-semibold hover:bg-white/90 transition"
                        >
                            Ver 3D
                        </a>
                        <Link
                            href="/#models"
                            className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm hover:bg-white/10 transition"
                        >
                            Outros modelos
                        </Link>
                    </div>
                </div>

                <div id="viewer" className="rounded-3xl border border-white/10 bg-white/5 overflow-hidden">
                    <div className="px-5 py-4 flex items-center justify-between border-b border-white/10">
                        <div>
                            <p className="text-sm font-semibold">{car.slug.toUpperCase()}</p>
                            <p className="text-xs text-white/60">Studio view • GLB</p>
                        </div>
                        <div className="text-xs text-white/60">Arraste • Scroll • Auto-rotate</div>
                    </div>

                    <div className="h-[60vh] min-h-[460px]">
                        <CarModelViewer modelUrl={car.modelUrl} />
                    </div>
                </div>
            </section>
        </main>
    );
}
