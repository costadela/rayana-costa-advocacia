import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import {
  createAdminSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_DURATION_SECONDS,
} from "@/lib/admin-session";
import {
  ipDaRequisicao,
  limparTentativas,
  registrarFalha,
  segundosDeBloqueio,
} from "@/lib/limite-login";

// Compara dois textos sempre no mesmo tempo, acertando ou errando.
// Uma comparação comum (===) para no primeiro caractere diferente, e o tempo de resposta
// poderia dar pistas de quantos caracteres estão certos.
function iguais(a: string, b: string): boolean {
  const hashA = createHash("sha256").update(a).digest();
  const hashB = createHash("sha256").update(b).digest();
  return timingSafeEqual(hashA, hashB);
}

const esperar = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms));

export async function POST(request: Request) {
  try {
    const ip = ipDaRequisicao(request);

    const bloqueio = segundosDeBloqueio(ip);
    if (bloqueio > 0) {
      const minutos = Math.ceil(bloqueio / 60);
      return NextResponse.json(
        {
          error: `Muitas tentativas incorretas. Tente de novo em ${minutos} ${
            minutos === 1 ? "minuto" : "minutos"
          }.`,
        },
        { status: 429, headers: { "Retry-After": String(bloqueio) } }
      );
    }

    const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD?.trim();

    if (!envEmail || !envPassword) {
      return NextResponse.json(
        { error: "Credenciais de administrador não configuradas no servidor." },
        { status: 500 }
      );
    }

    const body: unknown = await request.json().catch(() => null);
    const dados = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
    const inputEmail = typeof dados.email === "string" ? dados.email.trim().toLowerCase() : "";
    const inputPassword = typeof dados.password === "string" ? dados.password.trim() : "";

    // As duas comparações sempre acontecem, para o tempo não revelar se o e-mail estava certo
    const emailCerto = iguais(inputEmail, envEmail);
    const senhaCerta = iguais(inputPassword, envPassword);

    if (!emailCerto || !senhaCerta) {
      registrarFalha(ip);
      await esperar(500);
      return NextResponse.json({ error: "E-mail ou senha incorretos." }, { status: 401 });
    }

    limparTentativas(ip);

    const sessionToken = await createAdminSessionToken();
    const response = NextResponse.json({ success: true }, { status: 200 });

    response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true, // Impede que scripts no navegador leiam o cookie
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_DURATION_SECONDS,
      path: "/",
    });

    return response;
  } catch (err) {
    console.error("Erro no login:", err);
    return NextResponse.json({ error: "Erro interno no servidor." }, { status: 500 });
  }
}