import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin, logAdminAction } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { data: guest } = await supabaseAdmin
    .from("guests")
    .select("id, full_name, status, private_code")
    .eq("id", params.id)
    .single();

  if (!guest) {
    return NextResponse.json({ error: "Registro não encontrado." }, { status: 404 });
  }

  const { error } = await supabaseAdmin.from("guests").delete().eq("id", params.id);
  if (error) {
    return NextResponse.json({ error: "Erro ao remover convidado." }, { status: 500 });
  }

  await logAdminAction(admin.email, `Removeu registro de convidado: ${guest.full_name}`, {
    code: guest.private_code,
    previousStatus: guest.status,
  });

  return NextResponse.json({ message: "Registro removido." });
}
