export type DadosContato = {
  whatsapp: string;
  email: string;
  instagram: string | null;
  localizacao: string;
  horario: string;
};

export type ErrosContato = Partial<Record<keyof DadosContato, string>>;

type Resultado = { ok: true; dados: DadosContato } | { ok: false; erros: ErrosContato };

function texto(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

export function validarContato(entrada: Record<string, unknown>): Resultado {
  const erros: ErrosContato = {};

  const whatsapp = texto(entrada.whatsapp).replace(/\D/g, "");
  if (whatsapp.length < 10 || whatsapp.length > 11) {
    erros.whatsapp = "Informe o número com DDD (10 ou 11 dígitos).";
  }

  const email = texto(entrada.email).toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    erros.email = "Informe um e-mail válido.";
  }

  const instagramBruto = texto(entrada.instagram).replace(/^@/, "");
  const instagram = instagramBruto === "" ? null : instagramBruto;
  if (instagram !== null && !/^[A-Za-z0-9._]{1,30}$/.test(instagram)) {
    erros.instagram = "Use só o nome de usuário, sem espaços (ex.: rayanacosta.adv).";
  }

  const localizacao = texto(entrada.localizacao);
  if (localizacao.length < 2 || localizacao.length > 80) {
    erros.localizacao = "Informe a localização (até 80 caracteres).";
  }

  const horario = texto(entrada.horario);
  if (horario.length < 2 || horario.length > 80) {
    erros.horario = "Informe o horário de atendimento (até 80 caracteres).";
  }

  if (Object.keys(erros).length > 0) {
    return { ok: false, erros };
  }

  return { ok: true, dados: { whatsapp, email, instagram, localizacao, horario } };
}