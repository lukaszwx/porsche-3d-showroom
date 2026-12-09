"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";

const Configurador = dynamic(() => import("./Configurador"), {
  ssr: false,
  loading: () => <div className="carregamento-inicial" role="status">Preparando o estúdio 3D…</div>,
});

class LimiteDeErro extends Component<{ children: ReactNode }, { falhou: boolean }> {
  state = { falhou: false };
  static getDerivedStateFromError() { return { falhou: true }; }
  render() {
    if (this.state.falhou) return <div className="carregamento-inicial" role="alert"><p>Não foi possível abrir o modelo 3D.</p><button type="button" onClick={() => window.location.reload()}>Tentar novamente</button></div>;
    return this.props.children;
  }
}

export default function Visualizador() {
  return <LimiteDeErro><Configurador /></LimiteDeErro>;
}
