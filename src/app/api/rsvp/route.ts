import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import {
  computeEffectiveOpen,
  generatePrivateCode,
  getEventSettings,
  normalizeGuestName,
} from "@/lib/eventUtils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawName = typeof body?.name === "string" ? body.name.trim() : "";
    const allowSameName = Boolean(body?.allowSameName);

    if (rawName.length < 3) {
      return NextResponse.json(
        { error: "Por favor, informe seu nome completo (mínimo 3 letras)." },
        { status: 400 }
      );
    }

    if (rawName.length > 100) {
      return NextResponse.json(
        { error: "O nome informado é muito longo." },
        { status: 400 }
      );
    }

    // Verifica se confirmações estão abertas no backend
    const settings = await getEventSettings();
    const effective = computeEffectiveOpen(settings);
    if (!effective.effectivelyOpen) {
      return NextResponse.json(
        { error: "As confirmações de presença estão encerradas no momento." },
        { status: 403 }
      );
    }

    const normalized = normalizeGuestName(rawName);

    // Evita duplicidade acidental, mas permite homônimos se confirmado explicitamente
    if (!allowSameName) {
      const { data: existing } = await supabaseAdmin
        .from("guests")
        .select("id, full_name, confirmed_at")
        .eq("normalized_name", normalized)
        .eq("status", "confirmed")
        .limit(1);

      if (existing && existing.length > 0) {
        return NextResponse.json(
          {
            duplicateNameWarning: true,
            error: `Já existe uma presença confirmada para "${existing[0].full_name}". Se você já confirmou, use seu código individual abaixo. Se você é outra pessoa com o mesmo nome, clique em "Sou outra pessoa, confirmar mesmo assim".`,
          },
          { status: 409 }
        );
      }
    }

    const privateCode = generatePrivateCode();

    const { data, error } = await supabaseAdmin
      .from("guests")
      .insert({
        full_name: rawName,
        normalized_name: normalized,
        private_code: privateCode,
        status: "confirmed",
      })
      .select("full_name, private_code, status, confirmed_at")
      .single();

    if (error || !data) {
      console.error("Erro ao salvar confirmação:", error);
      return NextResponse.json(
        { error: "Não foi possível registrar sua confirmação agora. Tente novamente." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Presença confirmada! 💙 A Lyvia está muito feliz em ter você nesse momento especial!",
      guest: {
        name: data.full_name,
        code: data.private_code,
        status: data.status,
        confirmedAt: data.confirmed_at,
      },
    });
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }
}
