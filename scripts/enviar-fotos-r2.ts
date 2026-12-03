// Envia para o R2 as fotos que o banco usa e que hoje estão na pasta public/.
import { config } from "dotenv";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { enviarArquivo } from "../src/lib/r2";

config({ path: ".env.local" });

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const TIPOS: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
};

async function main() {
  const fotos = await prisma.projetoFoto.findMany({ select: { chave: true } });
  const cursos = await prisma.curso.findMany({
    where: { imagemChave: { not: null } },
    select: { imagemChave: true },
  });

  const chaves = [
    ...new Set([
      ...fotos.map((f) => f.chave),
      ...cursos.map((c) => c.imagemChave!),
    ]),
  ];

  console.log(`${chaves.length} arquivos para enviar.\n`);

  let enviados = 0;
  const falhas: string[] = [];

  for (const chave of chaves) {
    const tipo = TIPOS[path.extname(chave).toLowerCase()];
    if (!tipo) {
      falhas.push(`${chave} (extensão não reconhecida)`);
      continue;
    }

    try {
      const conteudo = await readFile(path.join("public", chave));
      await enviarArquivo(chave, conteudo, tipo);
      enviados++;
      console.log(`✓ ${chave} (${Math.round(conteudo.length / 1024)} KB)`);
    } catch (erro) {
      falhas.push(`${chave} (${erro instanceof Error ? erro.message : erro})`);
    }
  }

  console.log(`\n${enviados} enviados, ${falhas.length} com falha.`);
  if (falhas.length > 0) {
    console.log("\nFalhas:");
    falhas.forEach((f) => console.log(`✗ ${f}`));
    process.exitCode = 1;
  }
}

main()
  .catch((erro) => {
    console.error("Erro:", erro);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());