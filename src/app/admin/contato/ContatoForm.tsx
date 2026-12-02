"use client";

import { useState, type FormEvent } from "react";
import { formatarTelefone } from "@/lib/site";
import { validarContato, type DadosContato, type ErrosContato } from "@/lib/validar-contato";

type Campos = Record<keyof DadosContato, string>;

const ROTULOS: Record<keyof DadosContato, { rotulo: string; ajuda: string; placeholder: string }> = {
  whatsapp: {
    rotulo: "WhatsApp",
    ajuda: "Número que recebe as mensagens do formulário. Com DDD.",
    placeholder: "(32) 98509-4669",
  },
  email: {
    rotulo: "E-mail",
    ajuda: "Aparece no rodapé e na política de privacidade.",
    placeholder: "contato@exemplo.com",
  },
  instagram: {
    rotulo: "Instagram (opcional)",
    ajuda: "Só o nome de usuário. Se ficar vazio, o rodapé não mostra redes sociais.",
    placeholder: "rayanacosta.adv",
  },
  localizacao: {
    rotulo: "Localização",
    ajuda: "Cidade e estado, como aparece no rodapé.",
    placeholder: "Juiz de Fora, MG",
  },
  horario: {
    rotulo: "Horário de atendimento",
    ajuda: "Como aparece no rodapé.",
    placeholder: "Segunda a Sexta, 10h – 17h",
  },
};

const ORDEM: (keyof DadosContato)[] = ["whatsapp", "email", "instagram", "localizacao", "horario"];

export default function ContatoForm({ inicial }: { inicial: DadosContato }) {
  const valoresIniciais: Campos = {
    whatsapp: formatarTelefone(inicial.whatsapp),
    email: inicial.email,
    instagram: inicial.instagram ?? "",
    localizacao: inicial.localizacao,
    horario: inicial.horario,
  };

  const [campos, setCampos] = useState<Campos>(valoresIniciais);
  const [salvos, setSalvos] = useState<Campos>(valoresIniciais);
  const [erros, setErros] = useState<ErrosContato>({});
  const [erroGeral, setErroGeral] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  const alterado = ORDEM.some((campo) => campos[campo] !== salvos[campo]);

  function alterar(campo: keyof DadosContato, valor: string) {
    // O WhatsApp ganha a mesma máscara do formulário do site
    const novoValor =
      campo === "whatsapp" ? formatarTelefone(valor.replace(/\D/g, "").slice(0, 11)) : valor;

    setCampos((atual) => ({ ...atual, [campo]: novoValor }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
    setSucesso(false);
  }

  async function salvar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErroGeral("");
    setSucesso(false);

    // Confere antes de enviar, para avisar na hora
    const resultado = validarContato(campos);
    if (!resultado.ok) {
      setErros(resultado.erros);
      return;
    }

    setSalvando(true);
    try {
      const res = await fetch("/api/admin/contato", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resultado.dados),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        if (data?.erros) setErros(data.erros);
        throw new Error(data?.error || "Não foi possível salvar.");
      }

      const salvo: Campos = {
        whatsapp: formatarTelefone(resultado.dados.whatsapp),
        email: resultado.dados.email,
        instagram: resultado.dados.instagram ?? "",
        localizacao: resultado.dados.localizacao,
        horario: resultado.dados.horario,
      };
      setCampos(salvo);
      setSalvos(salvo);
      setSucesso(true);
    } catch (error) {
      console.error("Erro ao salvar contato:", error);
      setErroGeral(error instanceof Error ? error.message : "Não foi possível salvar.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form onSubmit={salvar} noValidate className="space-y-6">
      {ORDEM.map((campo) => {
        const { rotulo, ajuda, placeholder } = ROTULOS[campo];
        const erro = erros[campo];
        return (
          <div key={campo} className="space-y-1.5">
            <label htmlFor={campo} className="block text-sm text-offwhite/90 font-medium">
              {rotulo}
            </label>
            <input
              id={campo}
              name={campo}
              type={campo === "email" ? "email" : campo === "whatsapp" ? "tel" : "text"}
              value={campos[campo]}
              onChange={(e) => alterar(campo, e.target.value)}
              placeholder={placeholder}
              maxLength={campo === "email" ? 254 : 80}
              aria-invalid={erro ? true : undefined}
              aria-describedby={`${campo}-ajuda`}
              className={`w-full bg-black border rounded-md px-4 py-2.5 text-sm text-offwhite placeholder:text-offwhite/30 focus:outline-none transition-colors ${
                erro ? "border-red-500/60 focus:border-red-400" : "border-gold/20 focus:border-gold"
              }`}
            />
            <p id={`${campo}-ajuda`} className={`text-xs ${erro ? "text-red-400" : "text-offwhite/45"}`}>
              {erro ?? ajuda}
            </p>
          </div>
        );
      })}

      {erroGeral && (
        <p role="alert" className="text-sm text-red-400">
          {erroGeral}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4 pt-2">
        <button
          type="submit"
          disabled={!alterado || salvando}
          className="px-6 py-2.5 bg-gold text-bg font-medium rounded-md hover:bg-goldSoft transition-colors text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {salvando ? "Salvando..." : "Salvar alterações"}
        </button>
        {alterado && !salvando && (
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
            Dados salvos. O site já mostra as informações novas.
          </p>
        )}
      </div>
    </form>
  );
}