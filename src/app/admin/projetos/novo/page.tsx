import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import ProjetoForm from "../ProjetoForm";

export default async function NovoProjetoPage() {
  await connection();

  const tags = await prisma.projeto.findMany({
    distinct: ["tag"],
    select: { tag: true },
    orderBy: { tag: "asc" },
  });

  const hoje = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

  return (
    <div className="max-w-3xl w-full mx-auto px-6 py-10 space-y-8">
      <div className="space-y-3">
        <Link
          href="/admin/projetos"
          className="text-xs text-offwhite/60 hover:text-gold transition-colors"
        >
          ← Voltar para projetos
        </Link>
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl text-offwhite">Novo projeto</h2>
          <p className="text-xs text-offwhite/60 pt-1">
            Preencha os textos. Depois de criar, você envia as fotos e decide quando publicar.
          </p>
        </div>
      </div>

      <ProjetoForm
        inicial={{ tag: "", titulo: "", local: "", data: hoje, resumo: "", descricao: "" }}
        tagsSugeridas={tags.map((t) => t.tag)}
      />
    </div>
  );
}