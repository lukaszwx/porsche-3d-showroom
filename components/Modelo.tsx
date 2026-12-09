"use client";

import { useEffect, useMemo } from "react";
import { Center, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { acabamentos, veiculo } from "@/lib/veiculo";

type Malha = THREE.Mesh<THREE.BufferGeometry, THREE.Material | THREE.Material[]>;

function ehMalha(objeto: THREE.Object3D): objeto is Malha {
  return (objeto as Malha).isMesh === true;
}

function ehMaterialPintavel(material: THREE.Material): material is THREE.MeshStandardMaterial {
  return (material as THREE.MeshStandardMaterial).isMeshStandardMaterial === true;
}

// Os nomes internos do GLB são mantidos no idioma original para localizar suas peças.
function materialProtegido(nome: string) {
  return ["glass", "window", "windshield", "chrome", "metal", "rim", "wheel", "tire", "tyre", "rubber", "plastic", "interior", "seat", "leather", "light", "lamp", "emissive", "carbon", "brake", "caliper"].some(palavra => nome.toLowerCase().includes(palavra));
}

function indicaCarroceria(nome: string) {
  return ["paint", "body", "carbody", "exterior", "coach", "shell"].some(palavra => nome.toLowerCase().includes(palavra));
}

export default function Modelo({ cor, acabamento }: { cor: string; acabamento: (typeof acabamentos)[number] }) {
  const { scene: cenaOriginal } = useGLTF(veiculo.arquivo);

  // Clonamos os materiais para não alterar o modelo em cache.
  const { cena, materiaisPintura, materiaisRodas } = useMemo(() => {
    const cena = cenaOriginal.clone(true);
    const materiaisPintura = new Set<THREE.MeshStandardMaterial>();
    const materiaisRodas = new Set<THREE.MeshStandardMaterial>();
    const maior = { volume: -1, materiais: [] as THREE.MeshStandardMaterial[] };

    cena.traverse(objeto => {
      if (!ehMalha(objeto)) return;
      const lista = Array.isArray(objeto.material) ? objeto.material : [objeto.material];
      const roda = /^(Cylinder000|Cylinder001)/.test(objeto.name);
      const copias = lista.map(material => material.clone());
      objeto.material = Array.isArray(objeto.material) ? copias : copias[0];

      const candidatos = copias.filter(ehMaterialPintavel).filter(material => !materialProtegido(material.name));
      if (!roda) candidatos.filter(material => indicaCarroceria(material.name)).forEach(material => materiaisPintura.add(material));
      if (roda) copias.filter(ehMaterialPintavel).filter(material => material.name.toLowerCase() === "silver").forEach(material => materiaisRodas.add(material));

      // Plano alternativo original: procurar a maior malha elegível quando o GLB não identifica a pintura.
      if (!roda && candidatos.length && !copias.some(material => materialProtegido(material.name))) {
        objeto.geometry.computeBoundingBox();
        const tamanho = objeto.geometry.boundingBox?.getSize(new THREE.Vector3());
        if (tamanho) {
          const volume = tamanho.x * tamanho.y * tamanho.z;
          if (volume > maior.volume) { maior.volume = volume; maior.materiais = candidatos; }
        }
      }
    });

    if (!materiaisPintura.size) maior.materiais.forEach(material => materiaisPintura.add(material));
    return { cena, materiaisPintura, materiaisRodas };
  }, [cenaOriginal]);

  useEffect(() => {
    materiaisPintura.forEach(material => {
      material.color.set(cor);
      material.metalness = THREE.MathUtils.clamp(material.metalness, 0.25, 0.85);
      material.roughness = THREE.MathUtils.clamp(material.roughness, 0.15, 0.55);
    });
  }, [cor, materiaisPintura]);

  useEffect(() => {
    materiaisRodas.forEach(material => {
      material.color.set(acabamento.cor);
      material.metalness = acabamento.metalicidade;
      material.roughness = acabamento.rugosidade;
    });
  }, [acabamento, materiaisRodas]);

  return <Center><primitive object={cena} scale={0.8} /></Center>;
}
