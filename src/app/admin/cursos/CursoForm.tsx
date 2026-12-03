"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LIMITES_CURSO, validarCurso, type CamposCurso, type ErrosCurso } from "@/lib/validar-curso";

type Props = {
  // Sem cursoId: cria um curso novo. Com cursoId: edita os textos dele.
  cursoId?: string;
  inicial: CamposCurso;
};

const ESTILO_CAMPO =
  "w-full bg-black border rounded-md px-4 py-2.5 text-sm text-offwhite placeholder:text-offwhite/30 focus:outline-none transition-colors";

function estiloCampo(erro?: string) {
  return `${ESTILO_CAMPO} ${erro ? "border-red-500/60 focus:border-red-400" : "border-gold/20 focus:border-gold"}`;
}

export default function CursoForm({ cursoId, inicial }: Props) {
  const router = useRouter();
  const editando = Boolean(cursoId);

  const [campos, setCampos] = useState<CamposCurso>(inicial);
  const [salvos, setSalvos] = useState<CamposCurso>(inicial);
  const [erros, setErros] = useState<ErrosCurso>({});
  const [erroGeral, setErroGeral] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  const alterado = (Object.keys(campos) as (keyof CamposCurso)[]).some(
    (campo) => campos[campo] !== salvos[campo]
  );

  function alterar(campo: keyof CamposCurso, valor: string) {
    setCampos((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
    setSucesso(false);
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErroGeral("");
    setSucesso(false);

    const resultado = validarCurso(campos);
    if (!resultado.ok) {
      setErros(resultado.erros);
      return;
    }

    setSalvando(true);
    try {
      const res = await fetch(editando ? `/api/admin/cursos/${cursoId}` : "/api/admin/cursos", {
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
        router.push(`/admin/cursos/${data.id}`);
        return;
      }

      setSalvos(campos);
      setSucesso(true);
      router.refresh();
    } catch (error) {
      console.error("Erro ao salvar curso:", error);
      setErroGeral(error instanceof Error ? error.message : "Não foi possível salvar.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={salvar} noValidate className="space-y-6">
      <Campo id="selo" rotulo="Selo" erro={erros.selo} ajuda="Ex.: E-book Digital, Mentoria, Aula ao Vivo.">
        <input
          id="selo"
          value={campos.selo}
          onChange={(e) => alterar("selo", e.target.value)}
          maxLength={LIMITES_CURSO.selo}
          className={estiloCampo(erros.selo)}
        />
      </Campo>

      <Campo id="titulo" rotulo="Título" erro={erros.titulo}>
        <input
          id="titulo"
          value={campos.titulo}
          onChange={(e) => alterar("titulo", e.target.value)}
          maxLength={LIMITES_CURSO.titulo}
          className={estiloCampo(erros.titulo)}
        />
      </Campo>

      <Campo
        id="descricao"
        rotulo="Descrição"
        erro={erros.descricao}
        ajuda={`${campos.descricao.length}/${LIMITES_CURSO.descricao}`}
      >
        <textarea
          id="descricao"
          value={campos.descricao}
          onChange={(e) => alterar("descricao", e.target.value)}
          maxLength={LIMITES_CURSO.descricao}
          rows={5}
          className={`${estiloCampo(erros.descricao)} resize-y`}
        />
      </Campo>

      <div className="grid sm:grid-cols-2 gap-6">
        <Campo
          id="precoAtual"
          rotulo="Preço (opcional)"
          erro={erros.precoAtual}
          ajuda="Ex.: 57,00. Vazio = não mostra preço."
        >
          <CampoPreco
            id="precoAtual"
            valor={campos.precoAtual}
            aoMudar={(v) => alterar("precoAtual", v)}
            erro={erros.precoAtual}
          />
        </Campo>

        <Campo
          id="precoOriginal"
          rotulo="Preço riscado (opcional)"
          erro={erros.precoOriginal}
          ajuda='O preço "de", maior que o atual. Ex.: 99,00.'
        >
          <CampoPreco
            id="precoOriginal"
            valor={campos.precoOriginal}
            aoMudar={(v) => alterar("precoOriginal", v)}
            erro={erros.precoOriginal}
          />
        </Campo>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <Campo id="textoBotao" rotulo="Texto do botão" erro={erros.textoBotao} ajuda="Ex.: Garantir E-book.">
          <input
            id="textoBotao"
            value={campos.textoBotao}
            onChange={(e) => alterar("textoBotao", e.target.value)}
            maxLength={LIMITES_CURSO.textoBotao}
            className={estiloCampo(erros.textoBotao)}
          />
        </Campo>

        <Campo id="link" rotulo="Link do botão" erro={erros.link} ajuda="Página de compra ou inscrição.">
          <input
            id="link"
            type="url"
            value={campos.link}
            onChange={(e) => alterar("link", e.target.value)}
            maxLength={LIMITES_CURSO.link}
            placeholder="https://"
            className={estiloCampo(erros.link)}
          />
        </Campo>
      </div>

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
          {salvando ? "Salvando..." : editando ? "Salvar textos" : "Criar curso"}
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

function CampoPreco({
  id,
  valor,
  aoMudar,
  erro,
}: {
  id: string;
  valor: string;
  aoMudar: (valor: string) => void;
  erro?: string;
}) {
  return (
    <div className="relative">
      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-offwhite/50">R$</span>
      <input
        id={id}
        inputMode="decimal"
        value={valor}
        onChange={(e) => aoMudar(e.target.value)}
        placeholder="0,00"
        className={`${estiloCampo(erro)} pl-11`}
      />
    </div>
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