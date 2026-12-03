import type { Metadata } from "next";
import { buscarContato } from "@/lib/conteudo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Privacidade | Dra. Rayana Costa",
  description:
    "Como tratamos os dados enviados pelo formulário de contato, o uso institucional de imagem e como solicitar alteração ou remoção.",
};

const ULTIMA_ATUALIZACAO = "dezembro de 2026";

export default async function PoliticaDePrivacidadePage() {
  const contato = await buscarContato();

  const linkEmail = (
    <a
      href={`mailto:${contato.email}`}
      className="text-gold font-medium underline hover:text-gold/80 transition-colors"
    >
      {contato.email}
    </a>
  );

  return (
    <div className="max-w-4xl mx-auto px-6 py-16 text-offwhite/90">
      <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-offwhite mb-8 border-b border-gold/20 pb-4">
        Política de Privacidade
      </h1>

      <section className="space-y-6 leading-relaxed text-sm sm:text-base">
        <p className="text-offwhite/80">
          Este site possui caráter institucional e informativo. Esta política
          explica como tratamos os dados pessoais enviados pelo formulário de
          contato e como protegemos a imagem de pessoas que aparecem nos
          registros de projetos sociais, em conformidade com a Lei Geral de
          Proteção de Dados (Lei nº 13.709/2018).
        </p>

        <h2 className="font-serif text-xl font-medium text-gold mt-8">
          1. Responsável pelos dados
        </h2>
        <p className="text-offwhite/80">
          A responsável pelo tratamento dos dados é a {SITE.nome} (
          {SITE.oab}). Qualquer dúvida ou solicitação sobre os seus dados pode
          ser enviada para {linkEmail}.
        </p>

        <h2 className="font-serif text-xl font-medium text-gold mt-8">
          2. Dados enviados pelo formulário
        </h2>
        <p className="text-offwhite/80">
          Ao preencher o formulário de contato, você informa nome, WhatsApp,
          e-mail e um breve relato do caso. Esses dados são usados somente para
          retornar o seu contato e avaliar a possibilidade de atendimento. Eles
          não são vendidos, cedidos ou usados para envio de publicidade.
        </p>
        <p className="text-offwhite/80">
          As informações do relato são tratadas com sigilo profissional, nos
          termos do Estatuto da Advocacia. Recomendamos descrever apenas o
          necessário para um primeiro contato; os detalhes podem ser tratados
          diretamente no atendimento.
        </p>

        <h2 className="font-serif text-xl font-medium text-gold mt-8">
          3. Armazenamento e compartilhamento
        </h2>
        <p className="text-offwhite/80">
          Os dados ficam armazenados em servidores contratados para a
          hospedagem do site, com acesso restrito à advogada responsável, e são
          mantidos apenas pelo tempo necessário ao atendimento. Após o envio do
          formulário, a conversa continua pelo WhatsApp, serviço operado pela
          Meta, que possui política de privacidade própria.
        </p>

        <h2 className="font-serif text-xl font-medium text-gold mt-8">
          4. Cookies
        </h2>
        <p className="text-offwhite/80">
          Este site não utiliza cookies de rastreamento, publicidade ou
          análise de visitantes. O único cookie existente é usado no acesso
          restrito da área administrativa.
        </p>

        <h2 className="font-serif text-xl font-medium text-gold mt-8">
          5. Seus direitos
        </h2>
        <p className="text-offwhite/80">
          Você pode, a qualquer momento, solicitar a confirmação de que temos
          dados seus, o acesso a eles, a correção de informações ou a exclusão
          dos seus dados. Basta enviar um e-mail para {linkEmail}.
        </p>

        <h2 className="font-serif text-xl font-medium text-gold mt-8">
          6. Proteção e Respeito à Imagem
        </h2>
        <p className="text-offwhite/80">
          Todas as fotografias de projetos institucionais e ações sociais
          exibidas neste site são de autoria própria. Comprometemo-nos com a
          preservação da dignidade, privacidade e integridade visual de
          terceiros e pessoas em situação de vulnerabilidade. Por padrão,
          registros visuais que envolvem ambientes restritos, o sistema prisional
          ou terceiros passam por processos de descaracterização e desfoque
          visual (blur).
        </p>

        <h2 className="font-serif text-xl font-medium text-gold mt-8">
          7. Solicitação de Remoção ou Ajuste de Imagem
        </h2>
        <p className="text-offwhite/80">
          Se você se reconheceu em alguma imagem veiculada em nossos registros
          de projetos ou ações cidadãs — mesmo com o desfoque aplicável — e
          deseja a alteração, desfoque adicional ou remoção completa da
          fotografia, garantimos o atendimento imediato da sua solicitação.
        </p>

        <div className="bg-black/60 border border-gold/20 p-6 rounded-lg my-8 space-y-3">
          <h3 className="font-serif text-lg font-medium text-offwhite">
            Como solicitar a remoção ou ajuste?
          </h3>
          <p className="text-offwhite/80">
            Envie um e-mail informando o link ou contexto da página e a imagem
            em questão para o contato profissional:
          </p>
          <div>
            <a
              href={`mailto:${contato.email}`}
              className="text-gold font-medium underline hover:text-gold/80 transition-colors text-base"
            >
              {contato.email}
            </a>
          </div>
          <p className="text-xs text-offwhite/60">
            Sua solicitação será processada com prioridade e a imagem será
            ajustada ou removida prontamente.
          </p>
        </div>

        <p className="text-xs text-offwhite/50 pt-4 border-t border-gold/10">
          Última atualização: {ULTIMA_ATUALIZACAO}.
        </p>
      </section>
    </div>
  );
}