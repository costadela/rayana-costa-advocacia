import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { lerJson, respostas, temSessaoAdmin } from "@/lib/admin-api";
import { validarCurso } from "@/lib/validar-curso";

// Cria um curso como rascunho, no final da lista
export async function POST(request: Request) {
  try {
    if (!(await temSessaoAdmin())) return respostas.naoAutorizado();

    const body = await lerJson(request);
    if (!body) return respostas.invalido();

    const resultado = validarCurso(body);
    if (!resultado.ok) {
      return respostas.invalido("Revise os campos destacados.", { erros: resultado.erros });
    }

    const ultimo = await prisma.curso.aggregate({ _max: { ordem: true } });

    const curso = await prisma.curso.create({
      data: {
        ...resultado.dados,
        ordem: (ultimo._max.ordem ?? 0) + 1,
        publicado: false,
      },
      select: { id: true },
    });

    return NextResponse.json({ id: curso.id }, { status: 201 });
  } catch (erro) {
    return respostas.erroInterno("POST /api/admin/cursos", erro);
  }
}

// Muda a ordem de todos os cursos. Recebe { ordem: [idDoCurso1, idDoCurso2, ...] }.
export async function PUT(request: Request) {
  try {
    if (!(await temSessaoAdmin())) return respostas.naoAutorizado();

    const body = await lerJson(request);
    const ordem = body?.ordem;
    if (!Array.isArray(ordem) || !ordem.every((c) => typeof c === "string")) {
      return respostas.invalido();
    }

    const atuais = await prisma.curso.findMany({ select: { id: true } });
    const idsAtuais = new Set(atuais.map((c) => c.id));
    const mesmaLista =
      ordem.length === idsAtuais.size &&
      new Set(ordem).size === ordem.length &&
      ordem.every((cursoId) => idsAtuais.has(cursoId));

    if (!mesmaLista) {
      return respostas.invalido("A lista de cursos mudou. Recarregue a página e tente de novo.");
    }

    await prisma.$transaction(
      ordem.map((cursoId, posicao) =>
        prisma.curso.update({ where: { id: cursoId }, data: { ordem: posicao + 1 } })
      )
    );

    return NextResponse.json({ success: true });
  } catch (erro) {
    return respostas.erroInterno("PUT /api/admin/cursos", erro);
  }
}