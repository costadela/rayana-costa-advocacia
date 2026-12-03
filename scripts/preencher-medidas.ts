// Preenche a largura e a altura das fotos que ainda não têm essas medidas.
// Uso: npx tsx scripts/preencher-medidas.ts
import { config } from "dotenv";
import sharp from "sharp";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

config({ path: ".env.local" });

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  const base = (process.env.FOTOS_URL ?? "").replace(/\/+$/, "");
  if (!base.startsWith("https://")) {
    throw new Error("FOTOS_URL precisa estar configurada com o endereço do R2.");
  }

  const fotos = await prisma.projetoFoto.findMany({
    where: { OR: [{ largura: null }, { altura: null }] },
    select: { id: true, chave: true },
  });

  console.log(`${fotos.length} fotos sem medidas.\n`);
  let preenchidas = 0;

  for (const foto of fotos) {
    try {
      const resposta = await fetch(`${base}/${foto.chave}`);
      if (!resposta.ok) throw new Error(`R2 respondeu ${resposta.status}`);

      const conteudo = Buffer.from(await resposta.arrayBuffer());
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