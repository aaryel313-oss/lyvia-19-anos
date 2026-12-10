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
    const action = body?.action; // "close" | "reopen" | "update_deadline"

    if (action === "close" || action === "reopen") {
      const isOpen = action === "reopen";
      const nowIso = new Date().toISOString();

      const { error } = await supabaseAdmin
        .from("event_settings")
        .update({
          is_open: isOpen,
          manual_override: true,
          updated_at: nowIso,
          updated_by: admin.email,
        })
        .eq("id", 1);

      if (error) {
        return NextResponse.json({ error: "Erro ao atualizar status." }, { status: 500 });
      }

      await logAdminAction(
        admin.email,
        isOpen ? "Reabriu manualmente as confirmações" : "Encerrou manualmente as confirmações"
      );

      return NextResponse.json({
        message: isOpen
          ? "Confirmações reabertas imediatamente!"
          : "Confirmações encerradas com sucesso!",
      });
    }

    if (action === "update_deadline" && typeof body?.autoCloseAt === "string") {
      const nowIso = new Date().toISOString();
      const { error } = await supabaseAdmin
        .from("event_settings")
        .update({
          auto_close_at: body.autoCloseAt,
          manual_override: false,
          is_open: true,
          updated_at: nowIso,
          updated_by: admin.email,
        })
        .eq("id", 1);

      if (error) {
        return NextResponse.json({ error: "Erro ao atualizar prazo." }, { status: 500 });
      }

      await logAdminAction(admin.email, "Atualizou prazo automático de confirmações", {
        autoCloseAt: body.autoCloseAt,
      });

      return NextResponse.json({ message: "Prazo automático atualizado!" });
    }

    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }
}
