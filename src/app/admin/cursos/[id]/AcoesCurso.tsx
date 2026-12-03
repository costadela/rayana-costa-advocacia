"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Props = {
  cursoId: string;
  titulo: string;
  publicado: boolean;
};

export default function AcoesCurso({ cursoId, titulo, publicado }: Props) {
  const router = useRouter();
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);

  async function alternarPublicacao() {
    setErro("");
    setOcupado(true);
    try {
      const res = await fetch(`/api/admin/cursos/${cursoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicado: !publicado }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Não foi possível alterar a publicação.");
      router.refresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível alterar a publicação.");
    } finally {
      setOcupado(false);
    }
  }

  async function excluir() {
    setErro("");
    setOcupado(true);
    try {
      const res = await fetch(`/api/admin/cursos/${cursoId}`, { method: "DELETE" });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Não foi possível excluir o curso.");
      router.push("/admin/cursos");
      router.refresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível excluir o curso.");
      setOcupado(false);
    }
  }

  return (
    <section className="rounded-lg border border-gold/15 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-medium ${
              publicado
                ? "bg-green-500/10 text-green-400 border border-green-500/30"
                : "bg-offwhite/5 text-offwhite/60 border border-offwhite/15"
            }`}
          >
            {publicado ? "Publicado" : "Rascunho"}
          </span>
          {publicado && (
            <Link href="/cursos" target="_blank" className="text-xs text-gold hover:underline">
              Ver no site ↗
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={alternarPublicacao}
          disabled={ocupado}
          className={`px-5 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            publicado
              ? "border border-gold/30 text-offwhite/80 hover:text-offwhite hover:border-gold/60"
              : "bg-gold text-bg hover:bg-goldSoft"
          }`}
        >
          {publicado ? "Despublicar" : "Publicar no site"}
        </button>
      </div>

      <p className="text-xs text-offwhite/50">
        {publicado
          ? "Este curso está visível na página de cursos. Despublicar esconde o curso sem apagar nada."
          : "Este curso ainda não aparece no site."}
      </p>

      {erro && (
        <p role="alert" className="text-sm text-red-400">
          {erro}
        </p>
      )}

      <div className="pt-4 border-t border-gold/10">
        <button
          type="button"
          onClick={() => setConfirmarExclusao(true)}
          disabled={ocupado}
          className="text-xs text-red-400 hover:text-red-300 underline underline-offset-2 cursor-pointer disabled:opacity-40"
        >
          Excluir curso
        </button>
      </div>

      {confirmarExclusao && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="excluir-curso-titulo"
            className="bg-black border border-red-500/30 rounded-lg p-6 max-w-sm w-full space-y-4 shadow-2xl"
          >
            <h3 id="excluir-curso-titulo" className="font-serif text-lg text-offwhite">
              Excluir curso?
            </h3>
            <p className="text-xs text-offwhite/70 leading-relaxed">
              O curso &ldquo;{titulo}&rdquo; será apagado permanentemente, junto com a capa. Se
              quiser só tirar do site, use &ldquo;Despublicar&rdquo;.
            </p>
            {erro && (
              <p role="alert" className="text-sm text-red-400">
                {erro}
              </p>
            )}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmarExclusao(false);
                  setErro("");
                }}
                disabled={ocupado}
                className="px-4 py-2 border border-gold/20 text-offwhite/80 hover:text-offwhite rounded-md text-xs cursor-pointer disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={excluir}
                disabled={ocupado}
                className="px-4 py-2 bg-red-500/80 hover:bg-red-500 text-white font-medium rounded-md text-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                {ocupado ? "Excluindo..." : "Sim, excluir"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}