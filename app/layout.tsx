import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Porsche 911 | Estúdio 3D",
  description: "Estudo independente de visualização automotiva. Explore o Porsche 911 em 3D e personalize pintura e rodas.",
};

export default function LayoutPrincipal({ children: conteudo }: { children: ReactNode }) {
  return <html lang="pt-BR"><body>{conteudo}</body></html>;
}
