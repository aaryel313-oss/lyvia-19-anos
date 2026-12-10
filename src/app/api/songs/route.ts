import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const guestName = typeof body?.guestName === "string" ? body.guestName.trim() : "";
    const trackId = typeof body?.trackId === "string" ? body.trackId.trim() : "";
    const trackName = typeof body?.trackName === "string" ? body.trackName.trim() : "";
    const artistName = typeof body?.artistName === "string" ? body.artistName.trim() : "";
    const albumCover = typeof body?.albumCover === "string" ? body.albumCover.trim() : null;
    const previewUrl = typeof body?.previewUrl === "string" ? body.previewUrl.trim() : null;
    const spotifyUrl =
      typeof body?.spotifyUrl === "string" && body.spotifyUrl.trim()
        ? body.spotifyUrl.trim()
        : `https://open.spotify.com/track/${trackId}`;

    if (guestName.length < 2) {
      return NextResponse.json(
        { error: "Informe seu nome para identificar quem sugeriu a música." },
        { status: 400 }
      );
    }

    if (!trackId || !trackName || !artistName) {
      return NextResponse.json(
        { error: "Selecione uma faixa válida do Spotify antes de enviar." },
        { status: 400 }
      );
    }

    // Evita sugestões duplicadas (pendente, aprovada, adicionada ou aguardando manual)
    const { data: existing } = await supabaseAdmin
      .from("song_suggestions")
      .select("id, status, guest_name")
      .eq("track_id", trackId)
      .in("status", ["pending", "approved", "added", "manual_pending"])
      .limit(1);

    if (existing && existing.length > 0) {
      const st = existing[0].status;
      const msg =
        st === "pending"
          ? "Essa música já foi sugerida e está aguardando aprovação da Lyvia! 💙"
          : "Essa música já foi aprovada para a playlist da festa! 🎶";
      return NextResponse.json({ error: msg }, { status: 409 });
    }

    const { error } = await supabaseAdmin.from("song_suggestions").insert({
      guest_name: guestName.slice(0, 80),
      track_id: trackId,
      track_name: trackName,
      artist_name: artistName,
      album_cover: albumCover,
      preview_url: previewUrl,
      spotify_url: spotifyUrl,
      status: "pending",
    });

    if (error) {
      console.error("Erro ao salvar sugestão musical:", error);
      return NextResponse.json(
        { error: "Não foi possível registrar sua sugestão agora." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "Sugestão enviada! 💙 Assim que a Lyvia aprovar, ela entra na playlist da festa.",
    });
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }
}
