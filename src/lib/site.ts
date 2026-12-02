export const SITE = {
  nome: "Dra. Rayana Costa",
  escritorio: "Rayana Costa Advocacia",
  oab: "OAB/MG 192.542",
  url: "https://rayanacosta.adv.br",
} as const;

// "32985094669" -> "https://wa.me/5532985094669" (com mensagem opcional)
export function linkWhatsApp(numero: string, mensagem?: string): string {
  const base = `https://wa.me/55${numero.replace(/\D/g, "")}`;
  return mensagem ? `${base}?text=${encodeURIComponent(mensagem)}` : base;
}

// "32985094669" -> "(32) 98509-4669"
export function formatarTelefone(numero: string): string {
  const d = numero.replace(/\D/g, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return numero;
}

// "rayanacosta.adv" ou "@rayanacosta.adv" -> "https://www.instagram.com/rayanacosta.adv"
export function linkInstagram(usuario: string): string {
  return `https://www.instagram.com/${usuario.replace(/^@/, "")}`;
}