import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { urlDaFoto } from "@/lib/fotos";

// ---------- Formatação ----------

const MESES = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

// 2026-08-01 -> "AGO 2026"
export function formatarData(data: Date): string {
  return `${MESES[data.getUTCMonth()]} ${data.getUTCFullYear()}`;
}

// 5700 -> "R$ 57,00"
export function formatarPreco(centavos: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(centavos / 100);
}

// Tamanho automático dos cards, repetindo o padrão que o mosaico tem hoje
const PADRAO_CARDS = ["lg", "sm", "md", "sm", "md"] as const;
export type TamanhoCard = (typeof PADRAO_CARDS)[number];

// ---------- Projetos ----------

export type ProjetoCard = {
  slug: string;
  tag: string;
  titulo: string;
  local: string;
  data: string;
  resumo: string;
  capaUrl: string | null;
  tamanho: TamanhoCard;
};

export type FotoGaleria = {
  url: string;
  largura: number | null;
  altura: number | null;
};

export type ProjetoDetalhe = {
  slug: string;
  tag: string;
  titulo: string;
  local: string;
  data: string;
  paragrafos: string[];
  fotos: FotoGaleria[];
};

export async function listarProjetosPublicados(): Promise<ProjetoCard[]> {
  const projetos = await prisma.projeto.findMany({
    where: { publicado: true },
    orderBy: [{ data: "desc" }, { createdAt: "desc" }],
    include: { fotos: { orderBy: { ordem: "asc" }, take: 1 } },
  });

  return projetos.map((p, indice) => ({
    slug: p.slug,
    tag: p.tag,
    titulo: p.titulo,
    local: p.local,
    data: formatarData(p.data),
    resumo: p.resumo,
    capaUrl: p.fotos[0] ? urlDaFoto(p.fotos[0].chave) : null,
    tamanho: PADRAO_CARDS[indice % PADRAO_CARDS.length],
  }));
}

export async function buscarProjetoPublicado(slug: string): Promise<ProjetoDetalhe | null> {
  const p = await prisma.projeto.findFirst({
    where: { slug, publicado: true },
    include: { fotos: { orderBy: { ordem: "asc" } } },
  });

  if (!p) return null;

  return {
    slug: p.slug,
    tag: p.tag,
    titulo: p.titulo,
    local: p.local,
    data: formatarData(p.data),
    paragrafos: p.descricao
      .split(/\n\s*\n/)
      .map((paragrafo) => paragrafo.trim())
      .filter(Boolean),
    fotos: p.fotos.map((foto) => ({
      url: urlDaFoto(foto.chave),
      largura: foto.largura,
      altura: foto.altura,
    })),
  };
}

// ---------- Cursos ----------

export type CursoPublico = {
  id: string;
  selo: string;
  titulo: string;
  descricao: string;
  imagemUrl: string | null;
  precoAtual: string | null;
  precoOriginal: string | null;
  textoBotao: string;
  link: string;
};

export async function listarCursosPublicados(): Promise<CursoPublico[]> {
  const cursos = await prisma.curso.findMany({
    where: { publicado: true },
    orderBy: { ordem: "asc" },
  });

  return cursos.map((c) => ({
    id: c.id,
    selo: c.selo,
    titulo: c.titulo,
    descricao: c.descricao,
    imagemUrl: c.imagemChave ? urlDaFoto(c.imagemChave) : null,
    precoAtual: c.precoAtual !== null ? formatarPreco(c.precoAtual) : null,
    precoOriginal:
      c.precoAtual !== null && c.precoOriginal !== null ? formatarPreco(c.precoOriginal) : null,
    textoBotao: c.textoBotao,
    link: c.link,
  }));
}


// ---------- Configurações de contato ----------

export type Contato = {
  whatsapp: string;
  email: string;
  instagram: string | null;
  localizacao: string;
  horario: string;
};

// O rodapé, o formulário e as páginas pedem o contato na mesma visita:
// o cache do React faz uma consulta só por visita.
export const buscarContato = cache(async (): Promise<Contato> => {
  const c = await prisma.configuracao.findUnique({ where: { id: 1 } });

  if (!c) {
    throw new Error("Configuração de contato não encontrada. Rode o seed (npx prisma db seed).");
  }

  return {
    whatsapp: c.whatsapp,
    email: c.email,
    instagram: c.instagram,
    localizacao: c.localizacao,
    horario: c.horario,
  };
});