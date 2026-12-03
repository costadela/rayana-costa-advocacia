import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { urlDaFoto } from "@/lib/fotos";
import { ehUuid } from "@/lib/admin-api";
import ProjetoForm from "../ProjetoForm";
import GaleriaFotos from "./GaleriaFotos";
import AcoesProjeto from "./AcoesProjeto";

type Props = { params: Promise<{ id: string }> };

export default async function EditarProjetoPage({ params }: Props) {
  await connection();

  const { id } = await params;
  if (!ehUuid(id)) notFound();

  const projeto = await prisma.projeto.findUnique({
    where: { id },
    include: { fotos: { orderBy: { ordem: "asc" }, select: { id: true, chave: true } } },
  });
  if (!projeto) notFound();

  const tags = await prisma.projeto.findMany({
    distinct: ["tag"],
    select: { tag: true },
    orderBy: { tag: "asc" },
  });

  return (
    <div className="max-w-4xl w-full mx-auto px-6 py-10 space-y-10">
      <div className="space-y-3">
        <Link
          href="/admin/projetos"
          className="text-xs text-offwhite/60 hover:text-gold transition-colors"
        >
          ← Voltar para projetos
        </Link>
        <h2 className="font-serif text-2xl sm:text-3xl text-offwhite">{projeto.titulo}</h2>
      </div>

      <AcoesProjeto
        projetoId={projeto.id}
        titulo={projeto.titulo}
        slug={projeto.slug}
        publicado={projeto.publicado}
        totalFotos={projeto.fotos.length}
      />

      <GaleriaFotos
        projetoId={projeto.id}
        fotosIniciais={projeto.fotos.map((foto) => ({ id: foto.id, url: urlDaFoto(foto.chave) }))}
      />

      <section className="space-y-4">
        <h3 className="font-serif text-xl text-offwhite">Textos</h3>
        <ProjetoForm
          projetoId={projeto.id}
          inicial={{
            tag: projeto.tag,
            titulo: projeto.titulo,
            local: projeto.local,
            data: projeto.data.toISOString().slice(0, 10),
            resumo: projeto.resumo,
            descricao: projeto.descricao,
          }}
          tagsSugeridas={tags.map((t) => t.tag)}
        />
      </section>
    </div>
  );
}