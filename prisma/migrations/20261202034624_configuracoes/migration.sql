-- CreateTable
CREATE TABLE "configuracoes" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "whatsapp" VARCHAR(11) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "instagram" VARCHAR(60),
    "localizacao" VARCHAR(80) NOT NULL,
    "horario" VARCHAR(80) NOT NULL,
    "updated_at" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "configuracoes_pkey" PRIMARY KEY ("id")
);
