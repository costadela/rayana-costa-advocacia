import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { urlDaFoto } from "@/lib/fotos";
import { apagarArquivo, enviarArquivo } from "@/lib/r2";
import { ErroImagem, TAMANHO_MAXIMO_UPLOAD, gerarChave, processarFoto } from "@/lib/imagem";
import { ehUuid, lerJson, respostas, temSessaoAdmin } from "@/lib/admin-api";
import { MAXIMO_FOTOS_POR_PROJETO } from "@/lib/validar-projeto";

type Contexto = { params: Promise<{ id: string }> };


// Envia UMA foto (a tela manda uma de cada vez, mesmo quando ela escolhe várias)
export async function POST(request: Request, { params }: Contexto) {
  try {
    if (!(await temSessaoAdmin())) return respostas.naoAutorizado();

    const { id } = await params;
    if (!ehUuid(id)) return respostas.naoEncontrado("Projeto não encontrado.");

    // Recusa arquivos grandes antes mesmo de ler o conteúdo
    const tamanhoDeclarado = Number(request.headers.get("content-length") ?? 0);
    if (tamanhoDeclarado > TAMANHO_MAXIMO_UPLOAD + 1024 * 1024) {
      return respostas.invalido("A foto é grande demais (máximo de 15 MB).");
    }

    const projeto = await prisma.projeto.findUnique({
      where: { id },
      select: { _count: { select: { fotos: true } } },
    });
    if (!projeto) return respostas.naoEncontrado("Projeto não encontrado.");

    if (projeto._count.fotos >= MAXIMO_FOTOS_POR_PROJETO) {
      return respostas.invalido(`Cada projeto pode ter até ${MAXIMO_FOTOS_POR_PROJETO} fotos.`);
    }

    const formulario = await request.formData().catch(() => null);
    const arquivo = formulario?.get("foto");
    if (!(arquivo instanceof File) || arquivo.size === 0) {
      return respostas.invalido("Nenhuma foto foi enviada.");
    }
    if (arquivo.size > TAMANHO_MAXIMO_UPLOAD) {
      return respostas.invalido("A foto é grande demais (máximo de 15 MB).");
    }

    // Reduz, converte e limpa os metadados
    let foto;
    try {
      foto = await processarFoto(Buffer.from(await arquivo.arrayBuffer()));
    } catch (erro) {
      if (erro instanceof ErroImagem) return respostas.invalido(erro.message);
      throw erro;
    }

    // 1º o R2, 2º o banco: a foto só "existe" para o site depois de estar no R2
    const chave = gerarChave("projetos");
    await enviarArquivo(chave, foto.conteudo, foto.tipo);

    try {
      const ultima = await prisma.projetoFoto.aggregate({
        where: { projetoId: id },
        _max: { ordem: true },
      });

      const criada = await prisma.projetoFoto.create({
        data: {
          projetoId: id,
          chave,
          ordem: (ultima._max.ordem ?? -1) + 1,
          largura: foto.largura,
          altura: foto.altura,
        },
        select: { id: true, chave: true },
      });

      return NextResponse.json({ id: criada.id, url: urlDaFoto(criada.chave) }, { status: 201 });
    } catch (erro) {
      // O banco falhou: apaga o arquivo que acabou de ir para o R2, para não ficar órfão
      await apagarArquivo(chave).catch(() => {});
      throw erro;
    }
  } catch (erro) {
    return respostas.erroInterno("POST /api/admin/projetos/[id]/fotos", erro);
  }
}

// A primeira da lista vira a capa.
export async function PUT(request: Request, { params }: Contexto) {
  try {
    if (!(await temSessaoAdmin())) return respostas.naoAutorizado();

    const { id } = await params;
    if (!ehUuid(id)) return respostas.naoEncontrado("Projeto não encontrado.");

    const body = await lerJson(request);
    const ordem = body?.ordem;
    if (!Array.isArray(ordem) || !ordem.every((f) => typeof f === "string")) {
      return respostas.invalido();
    }

    const atuais = await prisma.projetoFoto.findMany({
      where: { projetoId: id },
      select: { id: true },
    });
    const idsAtuais = new Set(atuais.map((f) => f.id));
    const mesmaLista =
      ordem.length === idsAtuais.size &&
      new Set(ordem).size === ordem.length &&
      ordem.every((fotoId) => idsAtuais.has(fotoId));

    if (!mesmaLista) {
      return respostas.invalido("A lista de fotos mudou. Recarregue a página e tente de novo.");
    }

    await prisma.$transaction(
      ordem.map((fotoId, posicao) =>
        prisma.projetoFoto.update({ where: { id: fotoId }, data: { ordem: posicao } })
      )
    );

    return NextResponse.json({ success: true });
  } catch (erro) {
    return respostas.erroInterno("PUT /api/admin/projetos/[id]/fotos", erro);
  }
}