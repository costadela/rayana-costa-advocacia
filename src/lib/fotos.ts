export function urlDaFoto(chave: string): string {
  const base = (process.env.FOTOS_URL ?? "").replace(/\/+$/, "");
  const caminho = chave.replace(/^\/+/, "");
  return `${base}/${caminho}`;
}