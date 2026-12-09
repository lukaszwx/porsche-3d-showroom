import Image from "next/image";
import Visualizador from "@/components/Visualizador";
import { veiculo } from "@/lib/veiculo";

export default function Inicio() {
  return (
    <main className="showroom">
      <header className="cabecalho">
        <a className="marca" href="/" aria-label="Início">
          <Image src="/logo/porsche.svg" alt="" width={33} height={44} priority />
          <span>PORSCHE <small>ESTÚDIO 911</small></span>
        </a>
        <nav aria-label="Navegação principal">
          <a href="#configurador">Configurar</a>
          <a href="#sobre">Sobre</a>
        </nav>
        <span className="edicao">ESTUDO INDEPENDENTE</span>
      </header>
      <section className="introducao" aria-labelledby="titulo">
        <div>
          <p className="sobretitulo"><span /> EXPERIÊNCIA INTERATIVA</p>
          <h1 id="titulo">911<span>.</span></h1>
        </div>
        <div className="introducao-texto">
          <h2>{veiculo.nome}</h2>
          <p>Explore as proporções do 911 em três dimensões. Personalize a carroceria, escolha as rodas e observe cada ângulo.</p>
        </div>
      </section>
      <section id="configurador" aria-label="Configurador tridimensional">
        <Visualizador />
      </section>
      <section id="sobre" className="sobre">
        <div><p className="sobretitulo">01 / O PROJETO</p><h2>Design em movimento.</h2></div>
        <p>Um estudo autoral de visualização automotiva na web, desenvolvido com Next.js, Three.js e React Three Fiber. Não é um configurador oficial da Porsche.</p>
      </section>
      <footer className="rodape"><span>Lucas Neves · Portfólio</span><a href="https://github.com/lukaszwx/porsche-3d-showroom" target="_blank" rel="noreferrer">Código-fonte ↗</a><span>Sem vínculo com a Porsche AG.</span></footer>
    </main>
  );
}
