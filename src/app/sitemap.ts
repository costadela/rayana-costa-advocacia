import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE } from "@/lib/site";

// Gera o sitemap a cada pedido, para incluir na hora os projetos que ela publicar no painel
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paginasFixas: MetadataRoute.Sitemap = [
    { url: SITE.url },
    { url: `${SITE.url}/projetos-sociais` },
    { url: `${SITE.url}/cursos` },
    { url: `${SITE.url}/contato` },
    { url: `${SITE.url}/politica-de-privacidade` },
  ];

  try {
    // Só projetos publicados: rascunho nunca aparece para o Google
    const projetos = await prisma.projeto.findMany({
      where: { publicado: true },
      select: { slug: true, updatedAt: true },
    });

    const paginasDeProjetos = projetos.map((projeto) => ({
      url: `${SITE.url}/projetos-sociais/${projeto.slug}`,
      lastModified: projeto.updatedAt,
    }));

    return [...paginasFixas, ...paginasDeProjetos];
  } catch {
    // Se o banco falhar, entrega pelo menos as páginas fixas
    return paginasFixas;
  }
}