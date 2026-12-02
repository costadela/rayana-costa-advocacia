import { connection } from "next/server";
import { buscarContato } from "@/lib/conteudo";
import ContatoForm from "./ContatoForm";

export default async function AdminContatoPage() {
  await connection();
  const contato = await buscarContato();

  return (
    <div className="max-w-2xl w-full mx-auto px-6 py-10 space-y-8">
      <div>
        <h2 className="font-serif text-2xl sm:text-3xl text-offwhite">Dados de contato</h2>
        <p className="text-xs text-offwhite/60 pt-1">
          Estas informações aparecem no rodapé de todas as páginas, no formulário de contato e na
          política de privacidade. Ao salvar, o site é atualizado na hora.
        </p>
      </div>

      <ContatoForm inicial={contato} />
    </div>
  );
}