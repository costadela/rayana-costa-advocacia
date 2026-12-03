"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

type Props = {
  cursoId: string;
  capaInicial: string | null;
};

const TAMANHO_MAXIMO = 15 * 1024 * 1024;

export default function CapaCurso({ cursoId, capaInicial }: Props) {
  const router = useRouter();
  const seletor = useRef<HTMLInputElement>(null);

  const [capa, setCapa] = useState<string | null>(capaInicial);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState("");

  async function aoEscolherArquivo(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = "";
    if (!arquivo) return;

    if (arquivo.size > TAMANHO_MAXIMO) {
      setErro("A imagem é grande demais (máximo de 15 MB).");
      return;
    }

    setErro("");
    setOcupado(true);
    try {
      const formulario = new FormData();
      formulario.append("capa", arquivo);

      const res = await fetch(`/api/admin/cursos/${cursoId}/capa`, {
        method: "POST",
        body: formulario,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Não foi possível enviar a capa.");

      setCapa(data.url);
      router.refresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível enviar a capa.");
    } finally {
      setOcupado(false);
    }
  }

  async function remover() {
    if (!window.confirm("Remover a capa? O curso passa a usar o layout sem imagem.")) return;

    setErro("");
    setOcupado(true);
    try {
      const res = await fetch(`/api/admin/cursos/${cursoId}/capa`, { method: "DELETE" });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Não foi possível remover a capa.");

      setCapa(null);
      router.refresh();
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível remover a capa.");
    } finally {
      setOcupado(false);
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h3 className="font-serif text-xl text-offwhite">Capa (opcional)</h3>
        <p className="text-xs text-offwhite/60 pt-1">
          Com capa, o card mostra a imagem ao lado do texto. Sem capa, o card fica só com o texto.
          A imagem é recortada automaticamente no formato de capa de livro (3:4).
        </p>
      </div>

      <div className="flex items-center gap-6">
        <div className="relative aspect-[3/4] w-28 shrink-0 overflow-hidden rounded-md border border-gold/20 bg-zinc-900">
          {capa ? (
            <Image src={capa} alt="Capa do curso" fill sizes="112px" className="object-cover" />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-[11px] text-offwhite/40">
              Sem capa
            </span>
          )}
        </div>

        <div className="flex flex-col items-start gap-3">
          <input
            ref={seletor}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={aoEscolherArquivo}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => seletor.current?.click()}
            disabled={ocupado}
            className="px-5 py-2.5 border border-gold/40 text-gold rounded-md hover:bg-gold hover:text-black transition-colors text-sm font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {ocupado ? "Aguarde..." : capa ? "Trocar capa" : "+ Enviar capa"}
          </button>
          {capa && (
            <button
              type="button"
              onClick={remover}
              disabled={ocupado}
              className="text-xs text-red-400 hover:text-red-300 underline underline-offset-2 cursor-pointer disabled:opacity-30"
            >
              Remover capa
            </button>
          )}
        </div>
      </div>

      {erro && (
        <p role="alert" className="text-sm text-red-400">
          {erro}
        </p>
      )}
    </section>
  );
}