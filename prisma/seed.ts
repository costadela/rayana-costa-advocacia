import { config } from "dotenv";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { projects } from "../src/lib/projects";

config({ path: ".env.local" });

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

const MESES: Record<string, number> = {
  JAN: 0, FEV: 1, MAR: 2, ABR: 3, MAI: 4, JUN: 5,
  JUL: 6, AGO: 7, SET: 8, OUT: 9, NOV: 10, DEZ: 11,
};

// "AGO 2026" -> 1º de agosto de 2026 
function converterData(texto: string): Date {
  const [mes, ano] = texto.trim().split(/\s+/);
  const indice = MESES[mes?.toUpperCase()];
  if (indice === undefined || !ano) {
    throw new Error(`Data em formato inesperado: "${texto}"`);
  }
  return new Date(Date.UTC(Number(ano), indice, 1));
}

// "/projetos/foto.jpg" -> "projetos/foto.jpg" 
function paraChave(caminho: string): string {
  return caminho.replace(/^\//, "");
}

async function seedProjetos() {
  for (const p of projects) {
    const existente = await prisma.projeto.findUnique({ where: { slug: p.slug } });
    if (existente) {
      console.log(`↷ Já existe, mantido como está: ${p.title}`);
      continue;
    }

    // Garante que a capa seja a primeira foto da galeria
    const fotos = [p.imageUrl, ...p.gallery.filter((f) => f !== p.imageUrl)];

    await prisma.projeto.create({
      data: {
        slug: p.slug,
        tag: p.tag,
        titulo: p.title,
        local: p.location,
        data: converterData(p.date),
        resumo: p.summary.trim(),
        descricao: p.description.map((paragrafo) => paragrafo.trim()).join("\n\n"),
        publicado: true,
        fotos: {
          create: fotos.map((caminho, ordem) => ({ chave: paraChave(caminho), ordem })),
        },
      },
    });
    console.log(`✓ Projeto criado: ${p.title} (${fotos.length} fotos)`);
  }
}

async function seedCursos() {
  if ((await prisma.curso.count()) > 0) {
    console.log("↷ Já existem cursos no banco, nada foi alterado.");
    return;
  }

  await prisma.curso.createMany({
    data: [
      {
        selo: "E-book Digital",
        titulo: "Manual Prático de Execução Penal",
        descricao:
          "Guia prático e objetivo para compreender e atuar na fase de execução penal, com uma abordagem técnica e descomplicada. Desenvolvido para advogados criminalistas e estudantes que desejam aprofundar seus conhecimentos na área.",
        imagemChave: "imagens/capa-livro.jpg",
        precoAtual: 5700,
        precoOriginal: 9900,
        textoBotao: "Garantir E-book",
        link: "https://chk.eduzz.com/acgwm4ix",
        ordem: 1,
        publicado: true,
      },
      {
        selo: "Mentoria & Preparatório",
        titulo: "Mentoria PePOAB — Plano de Estudo Personalizado",
        descricao:
          "A aprovação na OAB não depende apenas de estudar mais, mas de saber o que estudar, como organizar a rotina e acompanhar a própria evolução. Um plano personalizado de estudos, com metas e acompanhamento até a prova.",
        imagemChave: null,
        textoBotao: "Conhecer a Mentoria",
        link: "https://pepoab.com.br",
        ordem: 2,
        publicado: true,
      },
    ],
  });
  console.log("✓ 2 cursos criados");
}

async function seedConfiguracao() {
  await prisma.configuracao.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      whatsapp: "32985094669",
      email: "rayanacosta.adv@hotmail.com",
      instagram: "rayanacosta.adv",
      localizacao: "Juiz de Fora, MG",
      horario: "Segunda a Sexta, 10h – 17h",
    },
  });
  console.log("✓ Configuração de contato pronta");
}

async function main() {
  await seedProjetos();
  await seedCursos();
  await seedConfiguracao();
}

main()
  .catch((erro) => {
    console.error("Erro no seed:", erro);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());