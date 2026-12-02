-- CreateEnum
CREATE TYPE "status_lead" AS ENUM ('novo', 'contatado', 'sem_resposta', 'cliente');

-- CreateTable
CREATE TABLE "leads" (
    "id" UUID NOT NULL,
    "nome" VARCHAR(200) NOT NULL,
    "whatsapp" VARCHAR(11) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "caso" TEXT NOT NULL,
    "status" "status_lead" NOT NULL DEFAULT 'novo',
    "anotacao" TEXT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "leads_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projetos" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "tag" VARCHAR(40) NOT NULL,
    "titulo" VARCHAR(150) NOT NULL,
    "local" VARCHAR(120) NOT NULL,
    "data" DATE NOT NULL,
    "resumo" VARCHAR(300) NOT NULL,
    "descricao" TEXT NOT NULL,
    "publicado" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "projetos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projeto_fotos" (
    "id" UUID NOT NULL,
    "projeto_id" UUID NOT NULL,
    "chave" VARCHAR(255) NOT NULL,
    "ordem" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "projeto_fotos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cursos" (
    "id" UUID NOT NULL,
    "selo" VARCHAR(30) NOT NULL,
    "titulo" VARCHAR(150) NOT NULL,
    "descricao" VARCHAR(600) NOT NULL,
    "imagem_chave" VARCHAR(255),
    "preco_atual" INTEGER,
    "preco_original" INTEGER,
    "texto_botao" VARCHAR(30) NOT NULL,
    "link" VARCHAR(500) NOT NULL,
    "ordem" INTEGER NOT NULL,
    "publicado" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "cursos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "projetos_slug_key" ON "projetos"("slug");

-- CreateIndex
CREATE INDEX "projeto_fotos_projeto_id_idx" ON "projeto_fotos"("projeto_id");

-- AddForeignKey
ALTER TABLE "projeto_fotos" ADD CONSTRAINT "projeto_fotos_projeto_id_fkey" FOREIGN KEY ("projeto_id") REFERENCES "projetos"("id") ON DELETE CASCADE ON UPDATE CASCADE;
