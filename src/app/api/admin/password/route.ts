import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin, logAdminAction } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";
    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "A nova senha deve ter pelo menos 6 caracteres." },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin.auth.admin.updateUserById(admin.id, {
      password: newPassword,
    });

    if (error) {
      return NextResponse.json(
        { error: "Não foi possível atualizar a senha." },
        { status: 500 }
      );
    }

    await logAdminAction(admin.email, "Alterou a própria senha de acesso");
    return NextResponse.json({ message: "Senha atualizada com sucesso!" });
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }
}
