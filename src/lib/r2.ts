import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

function variavel(nome: string): string {
  const valor = process.env[nome];
  if (!valor) {
    throw new Error(`${nome} não está configurada.`);
  }
  return valor;
}

let cliente: S3Client | null = null;

function r2(): S3Client {
  if (!cliente) {
    cliente = new S3Client({
      region: "auto",
      endpoint: variavel("R2_ENDPOINT"),
      credentials: {
        accessKeyId: variavel("R2_ACCESS_KEY_ID"),
        secretAccessKey: variavel("R2_SECRET_ACCESS_KEY"),
      },
    });
  }
  return cliente;
}

// Envia um arquivo para o bucket, na chave informada 
export async function enviarArquivo(
  chave: string,
  conteudo: Uint8Array,
  tipo: string
): Promise<void> {
  await r2().send(
    new PutObjectCommand({
      Bucket: variavel("R2_BUCKET"),
      Key: chave,
      Body: conteudo,
      ContentType: tipo,
      // Cada foto tem um nome único e nunca é sobrescrita,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );
}

// Apaga um arquivo do bucket
export async function apagarArquivo(chave: string): Promise<void> {
  await r2().send(
    new DeleteObjectCommand({
      Bucket: variavel("R2_BUCKET"),
      Key: chave,
    })
  );
}