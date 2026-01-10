export type CarSpec = { label: string; value: string };

export type Car = {
    slug: string;
    name: string;
    tagline: string;
    modelUrl: string;
    specs: CarSpec[];
};

export const cars: Car[] = [
    {
        slug: "911",
        name: "Porsche 911 Carrera",
        tagline: "Esportividade clássica, performance moderna.",
        modelUrl: "/models/porsche911.glb",
        specs: [
            { label: "0–100 km/h", value: "4.2s" },
            { label: "Potência", value: "385 hp" },
            { label: "Tração", value: "RWD" },
            { label: "Motor", value: "Boxer" },
        ],
    },
    // Você pode duplicar e trocar depois quando tiver outros GLB:
    {
        slug: "gt3",
        name: "Porsche 911 GT3",
        tagline: "Pista para a rua. Precisão absoluta.",
        modelUrl: "/models/porsche911.glb",
        specs: [
            { label: "0–100 km/h", value: "3.4s" },
            { label: "Potência", value: "510 hp" },
            { label: "Tração", value: "RWD" },
            { label: "Foco", value: "Track" },
        ],
    },
    {
        slug: "taycan",
        name: "Porsche Taycan",
        tagline: "Elétrico, instantâneo, Porsche.",
        modelUrl: "/models/porsche911.glb",
        specs: [
            { label: "0–100 km/h", value: "3.2s" },
            { label: "Potência", value: "590 hp" },
            { label: "Tração", value: "AWD" },
            { label: "Energia", value: "Elétrico" },
        ],
    },
];

export function getCar(slug: string) {
    return cars.find((c) => c.slug === slug);
}
