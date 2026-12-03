import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { urlDaFoto } from "@/lib/fotos";
import { apagarArquivo, enviarArquivo } from "@/lib/r2";
import { ErroImagem, TAMANHO_MAXIMO_UPLOAD, gerarChave, processarCapa } from "@/lib/imagem";
import { ehUuid, respostas, temSessaoAdmin } from "@/lib/admin-api";

type Contexto = { params: Promise<{ id: string }> };

// Envia uma capa nova. Se já existia uma, ela é substituída.
export async function POST(request: Request, { params }: Contexto) {
  try {
    if (!(await temSessaoAdmin())) return respostas.naoAutorizado();

    const { id } = await params;
    if (!ehUuid(id)) return respostas.naoEncontrado("Curso não encontrado.");

    const tamanhoDeclarado = Number(request.headers.get("content-length") ?? 0);
    if (tamanhoDeclarado > TAMANHO_MAXIMO_UPLOAD + 1024 * 1024) {
      return respostas.invalido("A imagem é grande demais (máximo de 15 MB).");
    }

    const curso = await prisma.curso.findUnique({
      where: { id },
      select: { imagemChave: true },
    });
    if (!curso) return respostas.naoEncontrado("Curso não encontrado.");

    const formulario = await request.formData().catch(() => null);
    const arquivo = formulario?.get("capa");
    if (!(arquivo instanceof File) || arquivo.size === 0) {
      return respostas.invalido("Nenhuma imagem foi enviada.");
    }
    if (arquivo.size > TAMANHO_MAXIMO_UPLOAD) {
      return respostas.invalido("A imagem é grande demais (máximo de 15 MB).");
    }

    let capa;
    try {
      capa = await processarCapa(Buffer.from(await arquivo.arrayBuffer()));
    } catch (erro) {
      if (erro instanceof ErroImagem) return respostas.invalido(erro.message);
      throw erro;
    }

    // 1º envia a capa nova, 2º aponta o banco para ela, 3º apaga a antiga
    const chave = gerarChave("cursos");
    await enviarArquivo(chave, capa.conteudo, capa.tipo);

    try {
      await prisma.curso.update({ where: { id }, data: { imagemChave: chave } });
    } catch (erro) {
      await apagarArquivo(chave).catch(() => {});
      throw erro;
    }

    if (curso.imagemChave) {
      await apagarArquivo(curso.imagemChave).catch((erro) => {
        console.error(`Capa antiga do curso ${id} ficou no R2:`, erro);
      });
    }

    return NextResponse.json({ url: urlDaFoto(chave) }, { status: 201 });
  } catch (erro) {
    return respostas.erroInterno("POST /api/admin/cursos/[id]/capa", erro);
  }
}

// Remove a capa: o curso passa a usar o layout sem imagem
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
    if (!curso.imagemChave) return NextResponse.json({ success: true });

    await prisma.curso.update({ where: { id }, data: { imagemChave: null } });
    await apagarArquivo(curso.imagemChave).catch((erro) => {
      console.error(`Capa do curso ${id} removida do banco, mas ficou no R2:`, erro);
    });

    return NextResponse.json({ success: true });
  } catch (erro) {
    return respostas.erroInterno("DELETE /api/admin/cursos/[id]/capa", erro);
  }
}