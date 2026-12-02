import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { isAdminSessionValid, SESSION_COOKIE_NAME } from "@/lib/admin-session";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const adminSession = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!(await isAdminSessionValid(adminSession))) {
      return NextResponse.json(
        { error: "Acesso não autorizado." },
        { status: 401 }
      );
    }

        const leads = await prisma.lead.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ leads }, { status: 200 });
  } catch (err) {
    console.error("Erro interno na rota GET /api/admin/leads:", err);
    return NextResponse.json(
      { error: "Erro interno no servidor." },
      { status: 500 }
    );
  }
}