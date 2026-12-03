import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { urlDaFoto } from "@/lib/fotos";
import { formatarPreco } from "@/lib/conteudo";
import ListaCursos from "./ListaCursos";

export default async function AdminCursosPage() {
  await connection();

  const cursos = await prisma.curso.findMany({
    orderBy: { ordem: "asc" },
    select: {
      id: true,
      selo: true,
      titulo: true,
      publicado: true,
      imagemChave: true,
      precoAtual: true,
    },
  });

  return (
    <div className="max-w-4xl w-full mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl text-offwhite">Cursos e materiais</h2>
          <p className="text-xs text-offwhite/60 pt-1">
            A ordem desta lista é a ordem da página de cursos. Use as setas para reorganizar.
          </p>
        </div>
        <Link
          href="/admin/cursos/novo"
          className="px-5 py-2.5 bg-gold text-bg font-medium rounded-md hover:bg-goldSoft transition-colors text-sm"
        >
          + Novo curso
        </Link>
      </div>

      <ListaCursos
        cursosIniciais={cursos.map((c) => ({
          id: c.id,
          selo: c.selo,
          titulo: c.titulo,
          publicado: c.publicado,
          capaUrl: c.imagemChave ? urlDaFoto(c.imagemChave) : null,
          preco: c.precoAtual !== null ? formatarPreco(c.precoAtual) : null,
        }))}
      />
    </div>
  );
}