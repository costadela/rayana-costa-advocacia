"use client";

import { useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { MAXIMO_FOTOS_POR_PROJETO } from "@/lib/validar-projeto";

type Foto = { id: string; url: string };

type Props = {
  projetoId: string;
  fotosIniciais: Foto[];
};

const TAMANHO_MAXIMO = 15 * 1024 * 1024;

export default function GaleriaFotos({ projetoId, fotosIniciais }: Props) {
  const router = useRouter();
  const seletor = useRef<HTMLInputElement>(null);

  const [fotos, setFotos] = useState<Foto[]>(fotosIniciais);
  const [enviando, setEnviando] = useState<{ atual: number; total: number } | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [erros, setErros] = useState<string[]>([]);

  // ---------- Enviar ----------

  async function aoEscolherArquivos(e: ChangeEvent<HTMLInputElement>) {
    const selecionados = Array.from(e.target.files ?? []);
    e.target.value = ""; // permite escolher os mesmos arquivos de novo, se precisar
    if (selecionados.length === 0) return;

    setErros([]);
    const novosErros: string[] = [];

    // Envia só as fotos que cabem no limite e avisa quais ficaram de fora
    const vagas = MAXIMO_FOTOS_POR_PROJETO - fotos.length;
    const arquivos = selecionados.slice(0, Math.max(vagas, 0));
    const deFora = selecionados.slice(Math.max(vagas, 0));
    if (deFora.length > 0) {
      novosErros.push(
        `O limite é de ${MAXIMO_FOTOS_POR_PROJETO} fotos por projeto. Não foram enviadas: ${deFora
          .map((a) => a.name)
          .join(", ")}.`
      );
    }

    // Uma foto de cada vez: mostra o progresso e uma falha não derruba as outras
    for (let i = 0; i < arquivos.length; i++) {
      const arquivo = arquivos[i];
      setEnviando({ atual: i + 1, total: arquivos.length });

      if (arquivo.size > TAMANHO_MAXIMO) {
        novosErros.push(`${arquivo.name}: maior que 15 MB.`);
        continue;
      }

      try {
        const formulario = new FormData();
        formulario.append("foto", arquivo);

        const res = await fetch(`/api/admin/projetos/${projetoId}/fotos`, {
          method: "POST",
          body: formulario,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) throw new Error(data?.error || "não foi possível enviar.");

        setFotos((atuais) => [...atuais, { id: data.id, url: data.url }]);
      } catch (erro) {
        novosErros.push(`${arquivo.name}: ${erro instanceof Error ? erro.message : "erro ao enviar."}`);
      }
    }

    setEnviando(null);
    setErros(novosErros);
    router.refresh();
  }

  // ---------- Reordenar ----------

  async function mover(indice: number, direcao: -1 | 1) {
    const destino = indice + direcao;
    if (destino < 0 || destino >= fotos.length) return;

    const anterior = fotos;
    const nova = [...fotos];
    [nova[indice], nova[destino]] = [nova[destino], nova[indice]];

    setFotos(nova); // muda na tela na hora; se o servidor recusar, volta
    setErros([]);
    setOcupado(true);
    try {
      const res = await fetch(`/api/admin/projetos/${projetoId}/fotos`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ordem: nova.map((f) => f.id) }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Não foi possível mudar a ordem.");
      router.refresh();
    } catch (erro) {
      setFotos(anterior);
      setErros([erro instanceof Error ? erro.message : "Não foi possível mudar a ordem."]);
    } finally {
      setOcupado(false);
    }
  }

  // ---------- Apagar ----------

  async function apagar(foto: Foto, indice: number) {
    const aviso =
      indice === 0
        ? "Apagar esta foto? Ela é a capa: a próxima foto passa a ser a capa."
        : "Apagar esta foto?";
    if (!window.confirm(aviso)) return;

    setErros([]);
    setOcupado(true);
    try {
      const res = await fetch(`/api/admin/projetos/${projetoId}/fotos/${foto.id}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Não foi possível apagar a foto.");

      setFotos((atuais) => atuais.filter((f) => f.id !== foto.id));
      router.refresh();
    } catch (erro) {
      setErros([erro instanceof Error ? erro.message : "Não foi possível apagar a foto."]);
    } finally {
      setOcupado(false);
    }
  }

  const bloqueado = ocupado || enviando !== null;
  const lotado = fotos.length >= MAXIMO_FOTOS_POR_PROJETO;

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h3 className="font-serif text-xl text-offwhite">Fotos</h3>
          <p className="text-xs text-offwhite/60 pt-1">
            {fotos.length} de {MAXIMO_FOTOS_POR_PROJETO} fotos. A primeira é a capa. Use as setas
            para mudar a ordem.
          </p>
        </div>

        <div>
          <input
            ref={seletor}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={aoEscolherArquivos}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => seletor.current?.click()}
            disabled={bloqueado || lotado}
            className="px-5 py-2.5 border border-gold/40 text-gold rounded-md hover:bg-gold hover:text-black transition-colors text-sm font-medium cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {enviando
              ? `Enviando ${enviando.atual} de ${enviando.total}...`
              : lotado
                ? "Limite de fotos atingido"
                : "+ Enviar fotos"}
          </button>
        </div>
      </div>

      {erros.length > 0 && (
        <div role="alert" className="rounded-md border border-red-500/30 bg-red-500/5 p-3 space-y-1">
          {erros.map((erro, i) => (
            <p key={i} className="text-xs text-red-400">
              {erro}
            </p>
          ))}
        </div>
      )}

      {fotos.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-gold/20 rounded-lg">
          <p className="text-sm text-offwhite/60">Nenhuma foto ainda.</p>
          <p className="text-xs text-offwhite/40 pt-1">
            Envie pelo menos uma para poder publicar o projeto.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {fotos.map((foto, indice) => (
            <li key={foto.id} className="space-y-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded border border-gold/15 bg-zinc-900">
                <Image
                  src={foto.url}
                  alt={`Foto ${indice + 1}`}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover"
                />
                <span className="absolute top-2 left-2 bg-black/80 text-[10px] font-mono text-offwhite/80 px-2 py-0.5 rounded">
                  {indice === 0 ? "CAPA" : String(indice + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="flex items-center justify-between gap-1">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => mover(indice, -1)}
                    disabled={bloqueado || indice === 0}
                    aria-label={`Mover foto ${indice + 1} para a esquerda`}
                    className="px-2 py-1 text-xs border border-gold/20 rounded text-offwhite/70 hover:text-offwhite hover:border-gold/50 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => mover(indice, 1)}
                    disabled={bloqueado || indice === fotos.length - 1}
                    aria-label={`Mover foto ${indice + 1} para a direita`}
                    className="px-2 py-1 text-xs border border-gold/20 rounded text-offwhite/70 hover:text-offwhite hover:border-gold/50 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    →
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => apagar(foto, indice)}
                  disabled={bloqueado}
                  className="text-xs text-red-400 hover:text-red-300 underline underline-offset-2 cursor-pointer disabled:opacity-30"
                >
                  Apagar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}