import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedAdmin, logAdminAction } from "@/lib/adminAuth";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { addTrackToLyviaPlaylist, removeTrackFromLyviaPlaylist } from "@/lib/spotify";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const decision = body?.decision; // "approve" | "reject" | "mark_manual_added" | "remove"

    const { data: song, error: findErr } = await supabaseAdmin
      .from("song_suggestions")
      .select("*")
      .eq("id", params.id)
      .single();

    if (findErr || !song) {
      return NextResponse.json({ error: "Sugestão não encontrada." }, { status: 404 });
    }

    const nowIso = new Date().toISOString();

    if (decision === "reject") {
      await supabaseAdmin
        .from("song_suggestions")
        .update({
          status: "rejected",
          reviewed_at: nowIso,
          reviewed_by: admin.email,
          error_message: null,
        })
        .eq("id", song.id);

      await logAdminAction(
        admin.email,
        `Recusou música "${song.track_name}" (${song.artist_name})`,
        { suggestedBy: song.guest_name }
      );

      return NextResponse.json({ message: "Sugestão recusada." });
    }

    if (decision === "approve") {
      const spotifyResult = await addTrackToLyviaPlaylist(song.track_id);

      const newStatus = spotifyResult.ok ? "added" : "manual_pending";
      const errorMsg = spotifyResult.ok ? null : spotifyResult.reason || "Inclusão manual necessária.";

      await supabaseAdmin
        .from("song_suggestions")
        .update({
          status: newStatus,
          reviewed_at: nowIso,
          reviewed_by: admin.email,
          error_message: errorMsg,
        })
        .eq("id", song.id);

      await logAdminAction(
        admin.email,
        spotifyResult.ok
          ? `Aprovou e adicionou ao Spotify: "${song.track_name}"`
          : `Aprovou (aguardando inclusão manual): "${song.track_name}"`,
        { suggestedBy: song.guest_name, spotifyReason: errorMsg }
      );

      return NextResponse.json({
        status: newStatus,
        message: spotifyResult.ok
          ? "Música aprovada e adicionada na playlist oficial do Spotify! 🎶"
          : `Música aprovada! Porém não foi adicionada automaticamente (${errorMsg}). Use o botão de inclusão manual.`,
      });
    }

    if (decision === "mark_manual_added") {
      await supabaseAdmin
        .from("song_suggestions")
        .update({
          status: "added",
          reviewed_at: nowIso,
          reviewed_by: admin.email,
          error_message: null,
        })
        .eq("id", song.id);

      await logAdminAction(
        admin.email,
        `Marcou música como adicionada manualmente: "${song.track_name}"`
      );

      return NextResponse.json({ message: "Status atualizado para adicionada!" });
    }

    if (decision === "remove") {
      const remResult = await removeTrackFromLyviaPlaylist(song.track_id);
      await supabaseAdmin
        .from("song_suggestions")
        .update({
          status: "removed",
          reviewed_at: nowIso,
          reviewed_by: admin.email,
          error_message: remResult.ok ? null : remResult.reason || null,
        })
        .eq("id", song.id);

      await logAdminAction(
        admin.email,
        `Removeu música aprovada "${song.track_name}" (histórico preservado)`,
        { spotifyRemoved: remResult.ok }
      );

      return NextResponse.json({
        message: remResult.ok
          ? "Música removida da playlist e histórico preservado."
          : `Marcada como removida no histórico. (${remResult.reason})`,
      });
    }

    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Erro ao processar decisão." }, { status: 400 });
  }
}
