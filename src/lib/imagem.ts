import { randomUUID } from "node:crypto";
import sharp from "sharp";

// Limite de cada arquivo enviado 
export const TAMANHO_MAXIMO_UPLOAD = 15 * 1024 * 1024;

// Erro "esperado", com uma mensagem que pode ser mostrada para ela no painel
export class ErroImagem extends Error {}

const FORMATOS_ACEITOS = ["jpeg", "png", "webp"];


export async function processarFoto(entrada: Buffer) {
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

  const { data, info } = await imagem
    .rotate() 
    .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer({ resolveWithObject: true });

  return { conteudo: data, tipo: "image/webp", largura: info.width, altura: info.height };
}

export function gerarChave(pasta: string): string {
  return `${pasta}/${randomUUID()}.webp`;
}