"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";

type CursoResumo = {
  id: string;
  selo: string;
  titulo: string;
  publicado: boolean;
  capaUrl: string | null;
  preco: string | null;
};

export default function ListaCursos({ cursosIniciais }: { cursosIniciais: CursoResumo[] }) {
  const router = useRouter();
  const [cursos, setCursos] = useState(cursosIniciais);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");

  async function mover(indice: number, direcao: -1 | 1) {
    const destino = indice + direcao;
    if (destino < 0 || destino >= cursos.length) return;

    const anterior = cursos;
    const nova = [...cursos];
    [nova[indice], nova[destino]] = [nova[destino], nova[indice]];

    setCursos(nova);
    setErro("");
    setOcupado(true);
    try {
      const res = await fetch("/api/admin/cursos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ordem: nova.map((c) => c.id) }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Não foi possível mudar a ordem.");
      router.refresh();
    } catch (e) {
      setCursos(anterior);
      setErro(e instanceof Error ? e.message : "Não foi possível mudar a ordem.");
    } finally {
      setOcupado(false);
    }
  }

  if (cursos.length === 0) {
    return (
      <div className="text-center py-16 border border-gold/15 rounded-lg">
        <p className="text-offwhite/60 text-sm">Nenhum curso cadastrado ainda.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {erro && (
        <p role="alert" className="text-sm text-red-400">
          {erro}
        </p>
      )}

      <ul className="divide-y divide-gold/10 border border-gold/15 rounded-lg overflow-hidden">
        {cursos.map((curso, indice) => (
          <li key={curso.id} className="flex items-center gap-3 p-4">
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => mover(indice, -1)}
                disabled={ocupado || indice === 0}
                aria-label={`Subir ${curso.titulo}`}
                className="px-2 py-0.5 text-xs border border-gold/20 rounded text-offwhite/70 hover:text-offwhite hover:border-gold/50 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => mover(indice, 1)}
                disabled={ocupado || indice === cursos.length - 1}
                aria-label={`Descer ${curso.titulo}`}
                className="px-2 py-0.5 text-xs border border-gold/20 rounded text-offwhite/70 hover:text-offwhite hover:border-gold/50 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ↓
              </button>
            </div>

            <Link
              href={`/admin/cursos/${curso.id}`}
              className="flex flex-1 min-w-0 items-center gap-4 rounded p-1 hover:bg-gold/5 transition-colors"
            >
              <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded bg-zinc-900 border border-gold/10">
                {curso.capaUrl && (
                  <Image src={curso.capaUrl} alt="" fill sizes="48px" className="object-cover" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[10px] text-gold uppercase tracking-wider">{curso.selo}</p>
                <p className="text-offwhite font-medium truncate">{curso.titulo}</p>
                <p className="text-xs text-offwhite/50 pt-0.5">
                  {curso.preco ?? "Sem preço"} · {curso.capaUrl ? "Com capa" : "Sem capa"}
                </p>
              </div>

              <span
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium ${
                  curso.publicado
                    ? "bg-green-500/10 text-green-400 border border-green-500/30"
                    : "bg-offwhite/5 text-offwhite/60 border border-offwhite/15"
                }`}
              >
                {curso.publicado ? "Publicado" : "Rascunho"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}