import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apagarArquivo } from "@/lib/r2";
import { ehUuid, lerJson, respostas, temSessaoAdmin } from "@/lib/admin-api";
import { validarProjeto } from "@/lib/validar-projeto";

type Contexto = { params: Promise<{ id: string }> };


export async function PATCH(request: Request, { params }: Contexto) {
  try {
    if (!(await temSessaoAdmin())) return respostas.naoAutorizado();

    const { id } = await params;
    if (!ehUuid(id)) return respostas.naoEncontrado("Projeto não encontrado.");

    const body = await lerJson(request);
    if (!body) return respostas.invalido();

    // Publicar / despublicar
    if (Object.keys(body).length === 1 && "publicado" in body) {
      if (typeof body.publicado !== "boolean") return respostas.invalido();

      const projeto = await prisma.projeto.findUnique({
        where: { id },
        select: { _count: { select: { fotos: true } } },
      });
      if (!projeto) return respostas.naoEncontrado("Projeto não encontrado.");

      if (body.publicado && projeto._count.fotos === 0) {
        return respostas.invalido("Envie pelo menos uma foto antes de publicar: ela será a capa.");
      }

      await prisma.projeto.update({ where: { id }, data: { publicado: body.publicado } });
      return NextResponse.json({ success: true });
    }

    // Alterar os textos
    const resultado = validarProjeto(body);
    if (!resultado.ok) {
      return respostas.invalido("Revise os campos destacados.", { erros: resultado.erros });
    }

    const { count } = await prisma.projeto.updateMany({
      where: { id },
      data: resultado.dados,
    });
    if (count === 0) return respostas.naoEncontrado("Projeto não encontrado.");

    return NextResponse.json({ success: true });
  } catch (erro) {
    return respostas.erroInterno("PATCH /api/admin/projetos/[id]", erro);
  }
}

// Exclui o projeto, as fotos do banco e os arquivos no R2
export async function DELETE(_request: Request, { params }: Contexto) {
  try {
    if (!(await temSessaoAdmin())) return respostas.naoAutorizado();

    const { id } = await params;
    if (!ehUuid(id)) return respostas.naoEncontrado("Projeto não encontrado.");

    const projeto = await prisma.projeto.findUnique({
      where: { id },
      select: { fotos: { select: { chave: true } } },
    });
    if (!projeto) return respostas.naoEncontrado("Projeto não encontrado.");

    // 1º o banco: o projeto e as fotos (onDelete: Cascade) somem do site na hora
    await prisma.projeto.delete({ where: { id } });

    // 2º os arquivos no R2. Se algum falhar, fica um arquivo órfão,
    // invisível no site; o importante é não deixar o site com foto quebrada.
    const resultados = await Promise.allSettled(
      projeto.fotos.map((foto) => apagarArquivo(foto.chave))
    );
    const falhas = resultados.filter((r) => r.status === "rejected");
    if (falhas.length > 0) {
      console.error(`Projeto ${id} excluído, mas ${falhas.length} arquivo(s) ficaram no R2.`);
    }

    return NextResponse.json({ success: true });
  } catch (erro) {
    return respostas.erroInterno("DELETE /api/admin/projetos/[id]", erro);
  }
}