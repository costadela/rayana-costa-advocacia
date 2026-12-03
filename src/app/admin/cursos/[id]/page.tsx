import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { urlDaFoto } from "@/lib/fotos";
import { ehUuid } from "@/lib/admin-api";
import { centavosParaPreco } from "@/lib/validar-curso";
import CursoForm from "../CursoForm";
import CapaCurso from "./CapaCurso";
import AcoesCurso from "./AcoesCurso";

type Props = { params: Promise<{ id: string }> };

export default async function EditarCursoPage({ params }: Props) {
  await connection();

  const { id } = await params;
  if (!ehUuid(id)) notFound();

  const curso = await prisma.curso.findUnique({ where: { id } });
  if (!curso) notFound();

  return (
    <div className="max-w-3xl w-full mx-auto px-6 py-10 space-y-10">
      <div className="space-y-3">
        <Link href="/admin/cursos" className="text-xs text-offwhite/60 hover:text-gold transition-colors">
          ← Voltar para cursos
        </Link>
        <h2 className="font-serif text-2xl sm:text-3xl text-offwhite">{curso.titulo}</h2>
      </div>

      <AcoesCurso cursoId={curso.id} titulo={curso.titulo} publicado={curso.publicado} />

      <CapaCurso
        cursoId={curso.id}
        capaInicial={curso.imagemChave ? urlDaFoto(curso.imagemChave) : null}
      />

      <section className="space-y-4">
        <h3 className="font-serif text-xl text-offwhite">Textos</h3>
        <CursoForm
          cursoId={curso.id}
          inicial={{
            selo: curso.selo,
            titulo: curso.titulo,
            descricao: curso.descricao,
            precoAtual: centavosParaPreco(curso.precoAtual),
            precoOriginal: centavosParaPreco(curso.precoOriginal),
            textoBotao: curso.textoBotao,
            link: curso.link,
          }}
        />
      </section>
    </div>
  );
}