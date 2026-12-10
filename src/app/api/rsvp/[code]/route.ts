import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: { code: string } }
) {
  const code = (params.code || "").trim().toUpperCase();
  if (!code || code.length < 6) {
    return NextResponse.json(
      { error: "Informe um código individual válido." },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("guests")
    .select("full_name, private_code, status, confirmed_at, cancelled_at, cancel_reason")
    .eq("private_code", code)
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Código não encontrado. Verifique se digitou exatamente como recebeu." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    guest: {
      name: data.full_name,
      code: data.private_code,
      status: data.status,
      confirmedAt: data.confirmed_at,
      cancelledAt: data.cancelled_at,
      cancelReason: data.cancel_reason,
    },
  });
}
