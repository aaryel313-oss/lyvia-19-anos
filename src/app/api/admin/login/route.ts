import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  checkRateLimit,
  clearFailedLogins,
  logAdminAction,
  registerFailedLogin,
} from "@/lib/adminAuth";
import { createSupabaseAuthClient } from "@/lib/supabaseAdmin";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const body = await req.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    const rateKey = `${ip}:${email}`;
    const limit = checkRateLimit(rateKey);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          error: `Muitas tentativas incorretas. Aguarde ${limit.waitSeconds}s antes de tentar novamente.`,
        },
        { status: 429 }
      );
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: "Informe e-mail e senha." },
        { status: 400 }
      );
    }

    const authClient = createSupabaseAuthClient();
    const { data, error } = await authClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data?.session?.access_token) {
      registerFailedLogin(rateKey);
      return NextResponse.json(
        { error: "Credenciais inválidas." },
        { status: 401 }
      );
    }

    clearFailedLogins(rateKey);
    await logAdminAction(email, "Login realizado no painel administrativo");

    const res = NextResponse.json({ ok: true, email });
    res.cookies.set(ADMIN_COOKIE_NAME, data.session.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12, // 12 horas
    });

    return res;
  } catch {
    return NextResponse.json({ error: "Erro ao processar login." }, { status: 400 });
  }
}
