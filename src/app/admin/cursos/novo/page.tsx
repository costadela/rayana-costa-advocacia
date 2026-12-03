import Link from "next/link";
import CursoForm from "../CursoForm";

export default function NovoCursoPage() {
  return (
    <div className="max-w-3xl w-full mx-auto px-6 py-10 space-y-8">
      <div className="space-y-3">
        <Link href="/admin/cursos" className="text-xs text-offwhite/60 hover:text-gold transition-colors">
          ← Voltar para cursos
        </Link>
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl text-offwhite">Novo curso</h2>
          <p className="text-xs text-offwhite/60 pt-1">
            Preencha os textos. Depois de criar, você pode enviar uma capa e decidir quando publicar.
          </p>
        </div>
      </div>

      <CursoForm
        inicial={{
          selo: "",
          titulo: "",
          descricao: "",
          precoAtual: "",
          precoOriginal: "",
          textoBotao: "",
          link: "",
        }}
      />
    </div>
  );
}