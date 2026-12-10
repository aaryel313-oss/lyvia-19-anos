import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = typeof body?.code === "string" ? body.code.trim().toUpperCase() : "";
    const reason = typeof body?.reason === "string" ? body.reason.trim().slice(0, 400) : "";

    if (!code) {
      return NextResponse.json(
        { error: "O código individual é obrigatório para cancelar." },
        { status: 400 }
      );
    }

    const { data: guest, error: findErr } = await supabaseAdmin
      .from("guests")
      .select("id, full_name, status")
      .eq("private_code", code)
      .single();

    if (findErr || !guest) {
      return NextResponse.json(
        { error: "Código individual inválido ou não encontrado." },
        { status: 404 }
      );
    }

    if (guest.status === "cancelled") {
      return NextResponse.json(
        { error: "Esta confirmação já foi cancelada anteriormente." },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const { data: updated, error: updErr } = await supabaseAdmin
      .from("guests")
      .update({
        status: "cancelled",
        cancelled_at: nowIso,
        cancel_reason: reason || null,
      })
      .eq("id", guest.id)
      .select("full_name, private_code, status, confirmed_at, cancelled_at, cancel_reason")
      .single();

    if (updErr || !updated) {
      return NextResponse.json(
        { error: "Erro ao registrar cancelamento. Tente novamente." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Seu cancelamento foi registrado. Sentiremos sua falta! 💙",
      guest: {
        name: updated.full_name,
        code: updated.private_code,
        status: updated.status,
        confirmedAt: updated.confirmed_at,
        cancelledAt: updated.cancelled_at,
        cancelReason: updated.cancel_reason,
      },
    });
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }
}
