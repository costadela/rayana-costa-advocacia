export type CamposProjeto = {
  tag: string;
  titulo: string;
  local: string;
  data: string; 
  resumo: string;
  descricao: string;
};

export type DadosProjeto = Omit<CamposProjeto, "data"> & { data: Date };

export type ErrosProjeto = Partial<Record<keyof CamposProjeto, string>>;

type Resultado = { ok: true; dados: DadosProjeto } | { ok: false; erros: ErrosProjeto };

export const LIMITES_PROJETO = {
  tag: 40,
  titulo: 150,
  local: 120,
  resumo: 300,
  descricao: 10000,
} as const;

export const MAXIMO_FOTOS_POR_PROJETO = 15;

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

export function validarProjeto(entrada: Record<string, unknown>): Resultado {
  const erros: ErrosProjeto = {};

  const tag = texto(entrada.tag);
  if (tag.length < 2 || tag.length > LIMITES_PROJETO.tag) {
    erros.tag = `Informe a categoria (até ${LIMITES_PROJETO.tag} caracteres).`;
  }

  const titulo = texto(entrada.titulo);
  if (titulo.length < 3 || titulo.length > LIMITES_PROJETO.titulo) {
    erros.titulo = `Informe o título (até ${LIMITES_PROJETO.titulo} caracteres).`;
  }

  const local = texto(entrada.local);
  if (local.length < 2 || local.length > LIMITES_PROJETO.local) {
    erros.local = `Informe o local (até ${LIMITES_PROJETO.local} caracteres).`;
  }

  const dataTexto = texto(entrada.data);
  const data = /^\d{4}-\d{2}-\d{2}$/.test(dataTexto)
    ? new Date(`${dataTexto}T00:00:00Z`)
    : null;
  if (!data || Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== dataTexto) {
    erros.data = "Informe uma data válida.";
  }

  const resumo = texto(entrada.resumo);
  if (resumo.length < 10 || resumo.length > LIMITES_PROJETO.resumo) {
    erros.resumo = `Escreva um resumo de 10 a ${LIMITES_PROJETO.resumo} caracteres.`;
  }

  const descricao = texto(entrada.descricao)
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n");
  if (descricao.length < 10 || descricao.length > LIMITES_PROJETO.descricao) {
    erros.descricao = `Escreva a descrição (de 10 a ${LIMITES_PROJETO.descricao} caracteres).`;
  }

  if (Object.keys(erros).length > 0 || !data) {
    return { ok: false, erros };
  }

  return { ok: true, dados: { tag, titulo, local, data, resumo, descricao } };
}

export function criarSlug(titulo: string): string {
  return titulo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") 
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") 
    .slice(0, 100)
    .replace(/-+$/, "");
}