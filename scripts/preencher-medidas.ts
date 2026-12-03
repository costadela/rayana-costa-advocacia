// Preenche a largura e a altura das fotos que ainda não têm essas medidas,
// lendo os arquivos da pasta public/ (as fotos originais do site).
import { config } from "dotenv";
import sharp from "sharp";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { readFile } from "node:fs/promises";
import path from "node:path";

config({ path: ".env.local" });

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {

  const fotos = await prisma.projetoFoto.findMany({
    where: { OR: [{ largura: null }, { altura: null }] },
    select: { id: true, chave: true },
  });

  console.log(`${fotos.length} fotos sem medidas.\n`);
  let preenchidas = 0;

  for (const foto of fotos) {
    try {
           const conteudo = await readFile(path.join("public", foto.chave));
      const { width, height, orientation } = await sharp(conteudo).metadata();
      if (!width || !height) throw new Error("medidas não encontradas");

      // Orientações 5 a 8 significam foto "deitada" nos metadados:
      // o navegador gira na hora de mostrar, então largura e altura se invertem
      const girada = (orientation ?? 1) >= 5;
      const largura = girada ? height : width;
      const altura = girada ? width : height;

      await prisma.projetoFoto.update({
        where: { id: foto.id },
        data: { largura, altura },
      });
      preenchidas++;
      console.log(`✓ ${foto.chave} (${largura} × ${altura})`);
    } catch (erro) {
      console.log(`✗ ${foto.chave}: ${erro instanceof Error ? erro.message : erro}`);
    }
  }

  console.log(`\n${preenchidas} de ${fotos.length} preenchidas.`);
}

main()
  .catch((erro) => {
    console.error("Erro:", erro);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());