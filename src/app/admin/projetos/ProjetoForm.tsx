"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  LIMITES_PROJETO,
  validarProjeto,
  type CamposProjeto,
  type ErrosProjeto,
} from "@/lib/validar-projeto";

type Props = {
  // Sem projetoId: cria um projeto novo. Com projetoId: edita os textos dele.
  projetoId?: string;
  inicial: CamposProjeto;
  tagsSugeridas: string[];
};

const ESTILO_CAMPO =
  "w-full bg-black border rounded-md px-4 py-2.5 text-sm text-offwhite placeholder:text-offwhite/30 focus:outline-none transition-colors";

function estiloCampo(erro?: string) {
  return `${ESTILO_CAMPO} ${erro ? "border-red-500/60 focus:border-red-400" : "border-gold/20 focus:border-gold"}`;
}

export default function ProjetoForm({ projetoId, inicial, tagsSugeridas }: Props) {
  const router = useRouter();
  const editando = Boolean(projetoId);

  const [campos, setCampos] = useState<CamposProjeto>(inicial);
  const [salvos, setSalvos] = useState<CamposProjeto>(inicial);
  const [erros, setErros] = useState<ErrosProjeto>({});
  const [erroGeral, setErroGeral] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  const alterado = (Object.keys(campos) as (keyof CamposProjeto)[]).some(
    (campo) => campos[campo] !== salvos[campo]
  );

  function alterar(campo: keyof CamposProjeto, valor: string) {
    setCampos((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
    setSucesso(false);
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErroGeral("");
    setSucesso(false);

    const resultado = validarProjeto(campos);
    if (!resultado.ok) {
      setErros(resultado.erros);
      return;
    }

    setSalvando(true);
    try {
      const res = await fetch(editando ? `/api/admin/projetos/${projetoId}` : "/api/admin/projetos", {
        method: editando ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(campos),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        if (data?.erros) setErros(data.erros);
        throw new Error(data?.error || "Não foi possível salvar.");
      }

      if (!editando) {
        // Projeto criado: vai para a página dele, onde ela envia as fotos
        router.push(`/admin/projetos/${data.id}`);
        return;
      }

      setSalvos(campos);
      setSucesso(true);
      router.refresh();
    } catch (error) {
      console.error("Erro ao salvar projeto:", error);
      setErroGeral(error instanceof Error ? error.message : "Não foi possível salvar.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={salvar} noValidate className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-6">
        <Campo id="tag" rotulo="Categoria" erro={erros.tag} ajuda="Ex.: AÇÃO SOCIAL. Aparece na etiqueta do card.">
          <input
            id="tag"
            list="tags-sugeridas"
            value={campos.tag}
            onChange={(e) => alterar("tag", e.target.value)}
            maxLength={LIMITES_PROJETO.tag}
            className={estiloCampo(erros.tag)}
          />
          <datalist id="tags-sugeridas">
            {tagsSugeridas.map((tag) => (
              <option key={tag} value={tag} />
            ))}
          </datalist>
        </Campo>

        <Campo id="data" rotulo="Data do evento" erro={erros.data}>
          <input
            id="data"
            type="date"
            value={campos.data}
            onChange={(e) => alterar("data", e.target.value)}
            className={`${estiloCampo(erros.data)} [color-scheme:dark]`}
          />
        </Campo>
      </div>

      <Campo id="titulo" rotulo="Título" erro={erros.titulo}>
        <input
          id="titulo"
          value={campos.titulo}
          onChange={(e) => alterar("titulo", e.target.value)}
          maxLength={LIMITES_PROJETO.titulo}
          className={estiloCampo(erros.titulo)}
        />
      </Campo>

      <Campo id="local" rotulo="Local" erro={erros.local} ajuda="Ex.: CERESP / JF">
        <input
          id="local"
          value={campos.local}
          onChange={(e) => alterar("local", e.target.value)}
          maxLength={LIMITES_PROJETO.local}
          className={estiloCampo(erros.local)}
        />
      </Campo>

      <Campo
        id="resumo"
        rotulo="Resumo"
        erro={erros.resumo}
        ajuda={`Aparece no card da lista de projetos. ${campos.resumo.length}/${LIMITES_PROJETO.resumo}`}
      >
        <textarea
          id="resumo"
          value={campos.resumo}
          onChange={(e) => alterar("resumo", e.target.value)}
          maxLength={LIMITES_PROJETO.resumo}
          rows={3}
          className={`${estiloCampo(erros.resumo)} resize-y`}
        />
      </Campo>

      <Campo
        id="descricao"
        rotulo="Descrição completa"
        erro={erros.descricao}
        ajuda="Aparece na página do projeto. Para separar parágrafos, deixe uma linha em branco entre eles."
      >
        <textarea
          id="descricao"
          value={campos.descricao}
          onChange={(e) => alterar("descricao", e.target.value)}
          maxLength={LIMITES_PROJETO.descricao}
          rows={10}
          className={`${estiloCampo(erros.descricao)} resize-y`}
        />
      </Campo>

      {erroGeral && (
        <p role="alert" className="text-sm text-red-400">
          {erroGeral}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={(editando && !alterado) || salvando}
          className="px-6 py-2.5 bg-gold text-bg font-medium rounded-md hover:bg-goldSoft transition-colors text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {salvando ? "Salvando..." : editando ? "Salvar textos" : "Criar projeto e enviar fotos"}
        </button>
        {editando && alterado && !salvando && (
          <button
            type="button"
            onClick={() => {
              setCampos(salvos);
              setErros({});
              setErroGeral("");
            }}
            className="text-xs text-offwhite/60 hover:text-offwhite underline underline-offset-2 cursor-pointer"
          >
            Desfazer alterações
          </button>
        )}
        {sucesso && !alterado && (
          <p role="status" className="text-sm text-green-400">
            Textos salvos.
          </p>
        )}
      </div>
    </form>
  );
}

function Campo({
  id,
  rotulo,
  erro,
  ajuda,
  children,
}: {
  id: string;
  rotulo: string;
  erro?: string;
  ajuda?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm text-offwhite/90 font-medium">
        {rotulo}
      </label>
      {children}
      {(erro || ajuda) && (
        <p className={`text-xs ${erro ? "text-red-400" : "text-offwhite/45"}`}>{erro ?? ajuda}</p>
      )}
    </div>
  );
}