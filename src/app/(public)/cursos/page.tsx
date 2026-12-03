import type { Metadata } from "next";
import { connection } from "next/server";
import Image from "next/image";
import { listarCursosPublicados, type CursoPublico } from "@/lib/conteudo";

export const metadata: Metadata = {
  title: "Formação | Dra. Rayana Costa",
  description:
    "Conteúdos, materiais e mentorias da Dra. Rayana Costa para estudantes e profissionais do Direito.",
};

export default async function Cursos() {
  // Gera a página a cada visita, para mostrar na hora o que ela publicar no painel
  await connection();
  const cursos = await listarCursosPublicados();

  return (
    <main className="min-h-screen bg-black">
      <section className="max-w-4xl mx-auto px-6 pt-32 pb-24">
        <div className="mb-12">
          <p className="text-gold text-xs tracking-widest uppercase font-medium mb-2">
            FORMAÇÃO
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-offwhite font-medium">
            Conhecimento que vira prática
          </h1>
          <p className="text-offwhite/85 text-sm sm:text-base mt-2 max-w-xl leading-relaxed">
            Conteúdos, materiais e mentorias desenvolvidos pela Dra. Rayana Costa para estudantes e profissionais que buscam conhecimento jurídico aplicável, direcionamento e segurança na prática.
          </p>
        </div>

        {cursos.length === 0 ? (
          <p className="text-offwhite/60 text-sm">Novos conteúdos em breve.</p>
        ) : (
          <div className="space-y-8">
            {cursos.map((curso) =>
              curso.imagemUrl ? (
                <CardComCapa key={curso.id} curso={curso} imagemUrl={curso.imagemUrl} />
              ) : (
                <CardSemCapa key={curso.id} curso={curso} />
              )
            )}
          </div>
        )}
      </section>
    </main>
  );
}

function Selo({ texto }: { texto: string }) {
  return (
    <span className="inline-block px-2.5 py-1 text-[11px] font-medium tracking-wider uppercase bg-gold/10 text-gold rounded border border-gold/20">
      {texto}
    </span>
  );
}

function Preco({ curso }: { curso: CursoPublico }) {
  if (!curso.precoAtual) return null;

  return (
    <div className="flex items-baseline gap-2.5">
      {curso.precoOriginal && (
        <span className="text-xs text-offwhite/50 line-through">{curso.precoOriginal}</span>
      )}
      <span className="font-serif text-2xl text-gold font-semibold">{curso.precoAtual}</span>
    </div>
  );
}

// Com capa: a capa à esquerda; preço e botão embaixo do texto
function CardComCapa({ curso, imagemUrl }: { curso: CursoPublico; imagemUrl: string }) {
  return (
    <div className="border border-gold/20 rounded-xl p-6 sm:p-8 bg-black grid sm:grid-cols-[140px_1fr] gap-6 sm:gap-8 items-center">
      <div className="relative aspect-[3/4] w-36 sm:w-full mx-auto sm:mx-0 rounded-lg overflow-hidden border border-gold/20 shadow-lg group">
        <Image
          src={imagemUrl}
          alt={`Capa: ${curso.titulo}`}
          fill
          sizes="140px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="space-y-4">
        <Cabecalho curso={curso} />

        <div className="pt-2 flex flex-wrap items-center gap-6 justify-between sm:justify-start">
          <Preco curso={curso} />
          <a
            href={curso.link}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto text-center px-6 py-3 bg-gold text-bg font-medium rounded-md hover:bg-goldSoft transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-gold/20 focus-ring"
          >
            {curso.textoBotao}
          </a>
        </div>
      </div>
    </div>
  );
}

// Sem capa: texto à esquerda; preço e botão numa coluna de largura fixa à direita.
// A largura fixa mantém o botão sempre no mesmo lugar, qualquer que seja o tamanho do texto.
function CardSemCapa({ curso }: { curso: CursoPublico }) {
  return (
    <div className="border border-gold/20 rounded-xl p-6 sm:p-8 bg-black">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-10">
        <div className="space-y-4 max-w-xl">
          <Cabecalho curso={curso} />
        </div>

        <div className="flex flex-col gap-3 md:w-64 shrink-0">
          {curso.precoAtual && (
            <div className="flex md:justify-center">
              <Preco curso={curso} />
            </div>
          )}
          <a
            href={curso.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center w-full px-4 py-3.5 border border-gold text-gold font-medium rounded-md hover:bg-gold hover:text-bg transition-all duration-300 focus-ring text-center"
          >
            {curso.textoBotao}&nbsp;→
          </a>
        </div>
      </div>
    </div>
  );
}

// Selo, título e descrição: iguais nos dois modelos de card
function Cabecalho({ curso }: { curso: CursoPublico }) {
  return (
    <>
      <div className="space-y-2">
        <Selo texto={curso.selo} />
        <h2 className="font-serif text-2xl text-offwhite font-medium">{curso.titulo}</h2>
      </div>
      <p className="text-offwhite/85 text-sm leading-relaxed">{curso.descricao}</p>
    </>
  );
}