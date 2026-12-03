import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { lerJson, respostas, temSessaoAdmin } from "@/lib/admin-api";
import { criarSlug, validarProjeto } from "@/lib/validar-projeto";

async function slugDisponivel(titulo: string): Promise<string> {
  const base = criarSlug(titulo) || "projeto";

  const existentes = await prisma.projeto.findMany({
    where: { slug: { startsWith: base } },
    select: { slug: true },
  });
  const usados = new Set(existentes.map((p) => p.slug));

  if (!usados.has(base)) return base;

  let numero = 2;
  while (usados.has(`${base}-${numero}`)) numero++;
  return `${base}-${numero}`;
}

export async function POST(request: Request) {
  try {
    if (!(await temSessaoAdmin())) return respostas.naoAutorizado();

    const body = await lerJson(request);
    if (!body) return respostas.invalido();

    const resultado = validarProjeto(body);
    if (!resultado.ok) {
      return respostas.invalido("Revise os campos destacados.", { erros: resultado.erros });
    }

    const projeto = await prisma.projeto.create({
      data: {
        ...resultado.dados,
        slug: await slugDisponivel(resultado.dados.titulo),
        publicado: false,
      },
      select: { id: true },
    });

    return NextResponse.json({ id: projeto.id }, { status: 201 });
  } catch (erro) {
    return respostas.erroInterno("POST /api/admin/projetos", erro);
  }
}