import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { apagarArquivo } from "@/lib/r2";
import { ehUuid, respostas, temSessaoAdmin } from "@/lib/admin-api";

type Contexto = { params: Promise<{ id: string; fotoId: string }> };

export async function DELETE(_request: Request, { params }: Contexto) {
  try {
    if (!(await temSessaoAdmin())) return respostas.naoAutorizado();

    const { id, fotoId } = await params;
    if (!ehUuid(id) || !ehUuid(fotoId)) return respostas.naoEncontrado("Foto não encontrada.");

    // Busca a foto junto com o projeto, conferindo que ela pertence a ele
    const foto = await prisma.projetoFoto.findFirst({
      where: { id: fotoId, projetoId: id },
      select: {
        chave: true,
        projeto: { select: { publicado: true, _count: { select: { fotos: true } } } },
      },
    });
    if (!foto) return respostas.naoEncontrado("Foto não encontrada.");

    if (foto.projeto.publicado && foto.projeto._count.fotos === 1) {
      return respostas.invalido(
        "Esta é a única foto de um projeto publicado. Envie outra antes, ou despublique o projeto."
      );
    }

    // 1º o banco (a foto some do site), 2º o R2 (mesma lógica da exclusão do projeto)
    await prisma.projetoFoto.delete({ where: { id: fotoId } });
    await apagarArquivo(foto.chave).catch((erro) => {
      console.error(`Foto ${fotoId} apagada do banco, mas o arquivo ficou no R2:`, erro);
    });

    return NextResponse.json({ success: true });
  } catch (erro) {
    return respostas.erroInterno("DELETE /api/admin/projetos/[id]/fotos/[fotoId]", erro);
  }
}