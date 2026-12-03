import { randomUUID } from "node:crypto";
import sharp from "sharp";

// Limite de cada arquivo enviado (fotos de celular costumam ter de 3 a 12 MB)
export const TAMANHO_MAXIMO_UPLOAD = 15 * 1024 * 1024;

// Erro "esperado", com uma mensagem que pode ser mostrada para ela no painel
export class ErroImagem extends Error {}

const FORMATOS_ACEITOS = ["jpeg", "png", "webp"];

// Abre a imagem e confere o formato pelo conteúdo (não pelo nome do arquivo)
async function abrirImagem(entrada: Buffer) {
  const imagem = sharp(entrada, { limitInputPixels: 50_000_000 });

  let formato: string | undefined;
  try {
    formato = (await imagem.metadata()).format;
  } catch {
    throw new ErroImagem("O arquivo não é uma imagem válida.");
  }

  if (!formato || !FORMATOS_ACEITOS.includes(formato)) {
    throw new ErroImagem("Formato não aceito. Envie fotos em JPG, PNG ou WebP.");
  }

  // Aplica a rotação do celular antes de os metadados serem descartados
  return imagem.rotate();
}

// Fotos dos projetos: reduz para caber em 1920 px, sem cortar, em WebP e sem metadados
export async function processarFoto(entrada: Buffer) {
  const imagem = await abrirImagem(entrada);

  const { data, info } = await imagem
    .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });

  return { conteudo: data, tipo: "image/webp", largura: info.width, altura: info.height };
}

// Capas dos cursos: recorta no formato de capa de livro (3:4), 600 x 800 px
export async function processarCapa(entrada: Buffer) {
  const imagem = await abrirImagem(entrada);

  const { data, info } = await imagem
    .resize({ width: 600, height: 800, fit: "cover", position: "centre" })
    .webp({ quality: 85 })
    .toBuffer({ resolveWithObject: true });

  return { conteudo: data, tipo: "image/webp", largura: info.width, altura: info.height };
}

// "projetos" -> "projetos/3f2a9c1e-....webp" (nome aleatório, impossível de adivinhar)
export function gerarChave(pasta: string): string {
  return `${pasta}/${randomUUID()}.webp`;
}