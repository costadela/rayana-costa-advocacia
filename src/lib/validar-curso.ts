export type CamposCurso = {
  selo: string;
  titulo: string;
  descricao: string;
  precoAtual: string; // como ela digita: "57,00" (vazio = sem preço)
  precoOriginal: string; // "99,00" (vazio = sem preço riscado)
  textoBotao: string;
  link: string;
};

export type DadosCurso = {
  selo: string;
  titulo: string;
  descricao: string;
  precoAtual: number | null; // em centavos: 5700
  precoOriginal: number | null;
  textoBotao: string;
  link: string;
};

export type ErrosCurso = Partial<Record<keyof CamposCurso, string>>;

type Resultado = { ok: true; dados: DadosCurso } | { ok: false; erros: ErrosCurso };

export const LIMITES_CURSO = {
  selo: 30,
  titulo: 150,
  descricao: 600,
  textoBotao: 30,
  link: 500,
} as const;

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

// "57,00" / "57" / "1.299,90" / "R$ 57,00" -> 5700 / 5700 / 129990 / 5700
// Vazio -> null. Inválido -> undefined.
export function precoParaCentavos(valor: string): number | null | undefined {
  const limpo = valor.replace(/R\$\s?/i, "").trim();
  if (limpo === "") return null;
  if (!/^\d{1,3}(\.?\d{3})*(,\d{1,2})?$/.test(limpo)) return undefined;

  const [reais, centavos = ""] = limpo.replace(/\./g, "").split(",");
  return Number(reais) * 100 + Number(centavos.padEnd(2, "0"));
}

// 5700 -> "57,00" (para preencher o campo na edição)
export function centavosParaPreco(centavos: number | null): string {
  if (centavos === null) return "";
  return (centavos / 100).toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function validarCurso(entrada: Record<string, unknown>): Resultado {
  const erros: ErrosCurso = {};

  const selo = texto(entrada.selo);
  if (selo.length < 2 || selo.length > LIMITES_CURSO.selo) {
    erros.selo = `Informe o selo (até ${LIMITES_CURSO.selo} caracteres).`;
  }

  const titulo = texto(entrada.titulo);
  if (titulo.length < 3 || titulo.length > LIMITES_CURSO.titulo) {
    erros.titulo = `Informe o título (até ${LIMITES_CURSO.titulo} caracteres).`;
  }

  const descricao = texto(entrada.descricao);
  if (descricao.length < 10 || descricao.length > LIMITES_CURSO.descricao) {
    erros.descricao = `Escreva a descrição (de 10 a ${LIMITES_CURSO.descricao} caracteres).`;
  }

  const precoAtual = precoParaCentavos(texto(entrada.precoAtual));
  if (precoAtual === undefined) {
    erros.precoAtual = "Use o formato 57,00.";
  }

  const precoOriginal = precoParaCentavos(texto(entrada.precoOriginal));
  if (precoOriginal === undefined) {
    erros.precoOriginal = "Use o formato 99,00.";
  } else if (precoOriginal !== null) {
    if (precoAtual === null) {
      erros.precoOriginal = "Preencha o preço atual para mostrar o preço riscado.";
    } else if (precoAtual !== undefined && precoOriginal <= precoAtual) {
      erros.precoOriginal = "O preço riscado precisa ser maior que o preço atual.";
    }
  }

  const textoBotao = texto(entrada.textoBotao);
  if (textoBotao.length < 2 || textoBotao.length > LIMITES_CURSO.textoBotao) {
    erros.textoBotao = `Informe o texto do botão (até ${LIMITES_CURSO.textoBotao} caracteres).`;
  }

  const link = texto(entrada.link);
  let linkValido = false;
  try {
    linkValido = new URL(link).protocol === "https:";
  } catch {
    linkValido = false;
  }
  if (!linkValido || link.length > LIMITES_CURSO.link) {
    erros.link = "Informe um link completo, começando com https://";
  }

  if (Object.keys(erros).length > 0 || precoAtual === undefined || precoOriginal === undefined) {
    return { ok: false, erros };
  }

  return {
    ok: true,
    dados: { selo, titulo, descricao, precoAtual, precoOriginal, textoBotao, link },
  };
}