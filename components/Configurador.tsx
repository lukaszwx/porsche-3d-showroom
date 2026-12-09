"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Html, Lightformer, OrbitControls, useProgress } from "@react-three/drei";
import type { OrbitControls as ControlesOrbitais } from "three-stdlib";
import { RotateCcw, Play, Pause, Move, ZoomIn } from "lucide-react";
import Modelo from "./Modelo";
import { pinturas, acabamentos, indiceDaConfiguracao } from "@/lib/veiculo";

function Carregamento() {
  const { progress: progresso } = useProgress();
  return <Html center><div className="progresso" role="status"><span>CARREGANDO MODELO 3D</span><strong>{Math.round(progresso)}%</strong><progress max={100} value={progresso} /></div></Html>;
}

function lerConfiguracao() {
  if (typeof window === "undefined") return { pintura: 0, roda: 0 };
  const parametros = new URLSearchParams(window.location.search);
  return {
    pintura: indiceDaConfiguracao(pinturas, parametros.get("color")),
    roda: indiceDaConfiguracao(acabamentos, parametros.get("wheels")),
  };
}

export default function Configurador() {
  const [configuracao, definirConfiguracao] = useState(lerConfiguracao);
  const [girar, definirGiro] = useState(false);
  const [visivel, definirVisibilidade] = useState(true);
  const controles = useRef<ControlesOrbitais | null>(null);
  const pintura = pinturas[configuracao.pintura];
  const acabamento = acabamentos[configuracao.roda];

  // Mantém os parâmetros antigos para que links de configurações continuem funcionando.
  function selecionar(novaConfiguracao: typeof configuracao) {
    definirConfiguracao(novaConfiguracao);
    const url = new URL(window.location.href);
    url.searchParams.set("color", pinturas[novaConfiguracao.pintura].codigo);
    url.searchParams.set("wheels", acabamentos[novaConfiguracao.roda].codigo);
    window.history.replaceState(null, "", url);
  }

  useEffect(() => {
    const aoNavegar = () => definirConfiguracao(lerConfiguracao());
    const aoMudarVisibilidade = () => definirVisibilidade(!document.hidden);
    const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
    const aoReduzir = () => { if (reduzirMovimento.matches) definirGiro(false); };
    window.addEventListener("popstate", aoNavegar);
    document.addEventListener("visibilitychange", aoMudarVisibilidade);
    reduzirMovimento.addEventListener("change", aoReduzir);
    return () => {
      window.removeEventListener("popstate", aoNavegar);
      document.removeEventListener("visibilitychange", aoMudarVisibilidade);
      reduzirMovimento.removeEventListener("change", aoReduzir);
    };
  }, []);

  function restaurarCamera() {
    definirGiro(false);
    controles.current?.reset();
  }

  return (
    <div className="configurador">
      <div className="palco">
        <div className="marca-dagua" aria-hidden="true">911</div>
        <div className="identificacao"><span className="ponto" /> MODELO 3D <span>01 / 01</span></div>
        <div className="cena">
          <Canvas
            camera={{ position: [0, 1, 3], fov: 40 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
            fallback={<div className="carregamento-inicial">Seu navegador não oferece suporte ao WebGL.</div>}
          >
            <ambientLight intensity={0.45} />
            <directionalLight position={[5, 6, 5]} intensity={1.1} />
            <Suspense fallback={<Carregamento />}>
              {/* Iluminação de estúdio criada localmente, sem depender de um HDR externo. */}
              <Environment resolution={256} frames={1}>
                <Lightformer intensity={3} position={[0, 4, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 3, 1]} />
                <Lightformer intensity={2} position={[4, 2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[6, 2, 1]} />
                <Lightformer intensity={1.5} position={[-4, 2, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 2, 1]} />
                <Lightformer intensity={2} position={[0, 2, -4]} scale={[6, 2, 1]} />
              </Environment>
              <Modelo cor={pintura.cor} acabamento={acabamento} />
            </Suspense>
            <OrbitControls ref={controles} enableDamping dampingFactor={0.08} rotateSpeed={0.6} zoomSpeed={0.8} autoRotate={girar && visivel} autoRotateSpeed={0.55} onStart={() => definirGiro(false)} enablePan={false} minDistance={2.2} maxDistance={5} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 2} />
          </Canvas>
        </div>
        <div className="instrucoes"><span><Move size={15} /> Arraste para girar</span><span><ZoomIn size={15} /> Role ou use dois dedos para aproximar</span></div>
        <div className="comandos-camera">
          <button type="button" aria-pressed={girar} onClick={() => definirGiro(atual => !atual)}>{girar ? <Pause size={17} /> : <Play size={17} />}{girar ? "Pausar" : "Girar"}</button>
          <button type="button" onClick={restaurarCamera}><RotateCcw size={17} /> Restaurar vista</button>
        </div>
      </div>
      <aside className="painel" aria-label="Personalização do veículo">
        <div className="painel-cabecalho"><p className="sobretitulo">PERSONALIZAÇÃO</p><h2>Seu 911.</h2></div>
        <fieldset>
          <legend><span>01</span> Pintura</legend>
          <p className="selecionado">{pintura.nome}</p>
          <div className="amostras">
            {pinturas.map((opcao, indice) => <button type="button" key={opcao.codigo} title={opcao.nome} aria-label={opcao.nome} aria-pressed={indice === configuracao.pintura} style={{ "--amostra": opcao.cor } as React.CSSProperties} onClick={() => selecionar({ ...configuracao, pintura: indice })}><span /></button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend><span>02</span> Acabamento das rodas</legend>
          <div className="acabamentos">
            {acabamentos.map((opcao, indice) => <button type="button" key={opcao.codigo} aria-pressed={indice === configuracao.roda} onClick={() => selecionar({ ...configuracao, roda: indice })}><span className="amostra-roda" style={{ backgroundColor: opcao.cor }} />{opcao.nome}<span className="indicador" /></button>)}
          </div>
        </fieldset>
        <button type="button" className="restaurar" onClick={() => { selecionar({ pintura: 0, roda: 0 }); restaurarCamera(); }}><RotateCcw size={16} /> Restaurar configuração</button>
      </aside>
    </div>
  );
}
