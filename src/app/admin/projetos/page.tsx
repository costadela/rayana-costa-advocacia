import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { urlDaFoto } from "@/lib/fotos";

export default async function AdminProjetosPage() {
  await connection();

  const projetos = await prisma.projeto.findMany({
    orderBy: [{ data: "desc" }, { createdAt: "desc" }],
    select: {
      id: true,
      titulo: true,
      tag: true,
      data: true,
      publicado: true,
      fotos: { orderBy: { ordem: "asc" }, take: 1, select: { chave: true } },
      _count: { select: { fotos: true } },
    },
  });

  return (
    <div className="max-w-6xl w-full mx-auto px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl text-offwhite">Projetos sociais</h2>
          <p className="text-xs text-offwhite/60 pt-1">
            Só os projetos publicados aparecem no site. Os rascunhos ficam visíveis apenas aqui.
          </p>
        </div>
        <Link
          href="/admin/projetos/novo"
          className="px-5 py-2.5 bg-gold text-bg font-medium rounded-md hover:bg-goldSoft transition-colors text-sm"
        >
          + Novo projeto
        </Link>
      </div>

      {projetos.length === 0 ? (
        <div className="text-center py-16 border border-gold/15 rounded-lg">
          <p className="text-offwhite/60 text-sm">Nenhum projeto cadastrado ainda.</p>
        </div>
      ) : (
        <ul className="divide-y divide-gold/10 border border-gold/15 rounded-lg overflow-hidden">
          {projetos.map((projeto) => (
            <li key={projeto.id}>
              <Link
                href={`/admin/projetos/${projeto.id}`}
                className="flex items-center gap-4 p-4 hover:bg-gold/5 transition-colors"
              >
                <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded bg-zinc-900">
                  {projeto.fotos[0] && (
                    <Image
                      src={urlDaFoto(projeto.fotos[0].chave)}
                      alt=""
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-offwhite font-medium truncate">{projeto.titulo}</p>
                  <p className="text-xs text-offwhite/50 pt-1">
                    {projeto.tag} · {projeto.data.toLocaleDateString("pt-BR", { timeZone: "UTC" })} ·{" "}
                    {projeto._count.fotos} {projeto._count.fotos === 1 ? "foto" : "fotos"}
                  </p>
                </div>

                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium ${
                    projeto.publicado
                      ? "bg-green-500/10 text-green-400 border border-green-500/30"
                      : "bg-offwhite/5 text-offwhite/60 border border-offwhite/15"
                  }`}
                >
                  {projeto.publicado ? "Publicado" : "Rascunho"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}