import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apagarArquivo } from "@/lib/r2";
import { ehUuid, lerJson, respostas, temSessaoAdmin } from "@/lib/admin-api";
import { validarCurso } from "@/lib/validar-curso";

type Contexto = { params: Promise<{ id: string }> };

// Dois usos:
// - { publicado: true | false }   -> publica ou despublica
// - { selo, titulo, ... }         -> altera os textos
export async function PATCH(request: Request, { params }: Contexto) {
  try {
    if (!(await temSessaoAdmin())) return respostas.naoAutorizado();

    const { id } = await params;
    if (!ehUuid(id)) return respostas.naoEncontrado("Curso não encontrado.");

    const body = await lerJson(request);
    if (!body) return respostas.invalido();

    // Publicar / despublicar (a capa é opcional, então não há condição)
    if (Object.keys(body).length === 1 && "publicado" in body) {
      if (typeof body.publicado !== "boolean") return respostas.invalido();

      const { count } = await prisma.curso.updateMany({
        where: { id },
        data: { publicado: body.publicado },
      });
      if (count === 0) return respostas.naoEncontrado("Curso não encontrado.");

      return NextResponse.json({ success: true });
    }

    // Alterar os textos
    const resultado = validarCurso(body);
    if (!resultado.ok) {
      return respostas.invalido("Revise os campos destacados.", { erros: resultado.erros });
    }

    const { count } = await prisma.curso.updateMany({ where: { id }, data: resultado.dados });
    if (count === 0) return respostas.naoEncontrado("Curso não encontrado.");

    return NextResponse.json({ success: true });
  } catch (erro) {
    return respostas.erroInterno("PATCH /api/admin/cursos/[id]", erro);
  }
}

// Exclui o curso e a capa dele no R2
export async function DELETE(_request: Request, { params }: Contexto) {
  try {
    if (!(await temSessaoAdmin())) return respostas.naoAutorizado();

    const { id } = await params;
    if (!ehUuid(id)) return respostas.naoEncontrado("Curso não encontrado.");

    const curso = await prisma.curso.findUnique({
      where: { id },
      select: { imagemChave: true },
    });
    if (!curso) return respostas.naoEncontrado("Curso não encontrado.");

    // 1º o banco, 2º o R2 (a mesma lógica dos projetos)
    await prisma.curso.delete({ where: { id } });

    if (curso.imagemChave) {
      await apagarArquivo(curso.imagemChave).catch((erro) => {
        console.error(`Curso ${id} excluído, mas a capa ficou no R2:`, erro);
      });
    }

    return NextResponse.json({ success: true });
  } catch (erro) {
    return respostas.erroInterno("DELETE /api/admin/cursos/[id]", erro);
  }
}