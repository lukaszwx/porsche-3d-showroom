"use client";

import dynamic from "next/dynamic";

const CarModelViewer = dynamic(() => import("@/components/CarModelViewer"), {
    ssr: false,
    loading: () => (
        <div className="h-full w-full grid place-items-center text-sm text-white/60">
            Carregando configurador…
        </div>
    ),
});

export default function ViewerBlock() {
    return <CarModelViewer modelUrl="/models/porsche911.glb" />;
}
