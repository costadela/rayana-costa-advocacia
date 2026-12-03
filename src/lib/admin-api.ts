import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isAdminSessionValid, SESSION_COOKIE_NAME } from "@/lib/admin-session";

// true se quem fez a requisição está logado no painel
export async function temSessaoAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  return isAdminSessionValid(cookieStore.get(SESSION_COOKIE_NAME)?.value);
}

// Lê o corpo da requisição como objeto JSON. Devolve null se for inválido.
export async function lerJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    if (typeof body === "object" && body !== null && !Array.isArray(body)) {
      return body as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function ehUuid(valor: string): boolean {
  return UUID_REGEX.test(valor);
}

// Respostas de erro padronizadas
export const respostas = {
  naoAutorizado: () => NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 }),
  invalido: (mensagem = "Corpo da requisição inválido.", extra?: object) =>
    NextResponse.json({ error: mensagem, ...extra }, { status: 400 }),
  naoEncontrado: (mensagem = "Não encontrado.") =>
    NextResponse.json({ error: mensagem }, { status: 404 }),
  erroInterno: (rota: string, erro: unknown) => {
    console.error(`Erro interno na rota ${rota}:`, erro);
    return NextResponse.json({ error: "Erro interno no servidor." }, { status: 500 });
  },
};