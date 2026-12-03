import { cache } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import { buscarProjetoPublicado, type FotoGaleria } from "@/lib/conteudo";

type Props = {
  params: Promise<{ slug: string }>;
};

// O título da aba e a página usam o mesmo projeto: o cache faz uma consulta só
const buscarProjeto = cache(buscarProjetoPublicado);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await buscarProjeto(slug);

  if (!project) return {};

  return {
    title: `${project.titulo} | Dra. Rayana Costa`,
    description: project.paragrafos[0],
  };
}

// Formato de cada foto no mosaico: o formato real dela, com limites só para os extremos.
// Fotos muito compridas (prints, panorâmicas) são cortadas para 2:3 (em pé) ou 16:9 (deitada).
// Foto sem medidas usa 4:3.
function proporcao(foto: FotoGaleria): number {
  if (!foto.largura || !foto.altura) return 4 / 3;
  const real = foto.largura / foto.altura;
  return Math.min(Math.max(real, 2 / 3), 16 / 9);
}

export default async function ProjectDetailPage({ params }: Props) {
  // Gera a página a cada visita, para mostrar na hora o que ela publicar no painel
  await connection();
  const { slug } = await params;
  const project = await buscarProjeto(slug);

  if (!project) notFound();

  return (
    <main className="min-h-screen bg-black text-offwhite">
      {/* Cabeçalho */}
      <section className="bg-[#0e0e0d] border-b border-gold/15 pt-36 sm:pt-40 pb-20 px-6 sm:px-12">
        <div className="max-w-5xl mx-auto space-y-8">
          <Reveal>
            <Link
              href="/projetos-sociais"
              className="inline-flex items-center gap-1.5 text-xs text-offwhite/60 hover:text-gold transition-colors font-mono tracking-wider uppercase"
            >
              ← Voltar para Projetos Sociais
            </Link>
          </Reveal>

          <Reveal>
            <div className="space-y-6">
              {/* Tag e Localização */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[10px] text-gold font-mono tracking-widest uppercase px-2.5 py-1 border border-gold/30 bg-black/60">
                  {project.tag}
                </span>
                <span className="text-offwhite/30 text-xs">•</span>
                <p className="text-xs font-mono text-offwhite/60 tracking-wider uppercase">
                  {project.local} — {project.data}
                </p>
              </div>

              {/* Título Principal */}
              <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl text-offwhite font-normal leading-[1.15]">
                {project.titulo}
              </h1>

              {/* Parágrafos da Descrição */}
              <div className="space-y-4 pt-6 border-t border-white/10 max-w-3xl">
                {project.paragrafos.map((paragraph, i) => (
                  <p
                    key={i}
                    className="text-sm sm:text-base text-offwhite/80 leading-relaxed font-light"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Galeria */}
      {project.fotos.length > 0 && (
        <section className="py-20 px-6 sm:px-12 bg-black">
          <div className="max-w-5xl mx-auto">
            <Reveal>
              <div className="space-y-8">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <p className="text-xs font-mono text-gold uppercase tracking-widest">
                    Registros da Ação
                  </p>
                  <p className="text-[10px] font-mono text-offwhite/40 uppercase tracking-widest">
                    {project.fotos.length} FOTOS
                  </p>
                </div>

                <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
                  {project.fotos.map((foto, index) => (
                    <div
                      key={index}
                      style={{ aspectRatio: proporcao(foto) }}
                      className="relative mb-6 w-full bg-[#111113] border border-white/10 overflow-hidden group rounded-none break-inside-avoid hover:border-gold/40 transition-all duration-300"
                    >
                      <Image
                        src={foto.url}
                        alt={`Foto ${index + 1} do projeto ${project.titulo}`}
                        fill
                        className="object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      />
                      <div className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-sm px-2 py-0.5 text-[9px] font-mono text-offwhite/40 border border-white/10">
                        {String(index + 1).padStart(2, "0")}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}
    </main>
  );
}