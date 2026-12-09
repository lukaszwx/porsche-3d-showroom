// Apenas o modelo 3D que está realmente disponível no repositório.
export const veiculo = {
  nome: "Porsche 911",
  arquivo: "/models/porsche911.glb",
} as const;

export const pinturas = [
  { nome: "Vermelho", cor: "#B4001A", codigo: "guards-red" },
  { nome: "Amarelo", cor: "#F3C300", codigo: "racing-yellow" },
  { nome: "Branco", cor: "#F2F2F2", codigo: "carrara-white" },
  { nome: "Preto", cor: "#0B0B0C", codigo: "jet-black" },
  { nome: "Prata", cor: "#B9BCC2", codigo: "gt-silver" },
  { nome: "Azul", cor: "#00B7D6", codigo: "miami-blue" },
] as const;

export const acabamentos = [
  { nome: "Prata", cor: "#B9BCC2", codigo: "silver", metalicidade: 0.9, rugosidade: 0.25 },
  { nome: "Preto acetinado", cor: "#0B0B0C", codigo: "satin-black", metalicidade: 0.7, rugosidade: 0.45 },
  { nome: "Grafite", cor: "#5F6670", codigo: "gunmetal", metalicidade: 0.85, rugosidade: 0.35 },
] as const;

export function indiceDaConfiguracao(opcoes: readonly { codigo: string }[], codigo: string | null) {
  return Math.max(0, opcoes.findIndex(opcao => opcao.codigo === codigo));
}
