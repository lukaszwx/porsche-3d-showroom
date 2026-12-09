import { notFound, redirect } from "next/navigation";

// Preserva links antigos do 911, sem exibir outros carros com o modelo errado.
export default async function PaginaAntiga({ params, searchParams }: {
  params: Promise<{ model: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { model: modelo } = await params;
  if (modelo !== "911") notFound();
  const consulta = await searchParams;
  const parametros = new URLSearchParams();
  for (const chave of ["color", "wheels"]) {
    if (typeof consulta[chave] === "string") parametros.set(chave, consulta[chave]);
  }
  redirect("/" + (parametros.size ? "?" + parametros.toString() : "") + "#configurador");
}
