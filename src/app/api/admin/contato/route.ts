import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { isAdminSessionValid, SESSION_COOKIE_NAME } from "@/lib/admin-session";
import { validarContato } from "@/lib/validar-contato";

export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies();
    if (!(await isAdminSessionValid(cookieStore.get(SESSION_COOKIE_NAME)?.value))) {
      return NextResponse.json({ error: "Acesso não autorizado." }, { status: 401 });
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
    }

    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      return NextResponse.json({ error: "Corpo da requisição inválido." }, { status: 400 });
    }

    const resultado = validarContato(body as Record<string, unknown>);
    if (!resultado.ok) {
      return NextResponse.json(
        { error: "Revise os campos destacados.", erros: resultado.erros },
        { status: 400 }
      );
    }

    await prisma.configuracao.upsert({
      where: { id: 1 },
      update: resultado.dados,
      create: { id: 1, ...resultado.dados },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Erro interno na rota PUT /api/admin/contato:", error);
    return NextResponse.json({ error: "Erro interno no servidor." }, { status: 500 });
  }
}