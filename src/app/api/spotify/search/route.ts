import { NextRequest, NextResponse } from "next/server";
import { getSpotifyAppToken, isSpotifyConfigured, mapSpotifyTrack } from "@/lib/spotify";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (!q) {
    return NextResponse.json({ tracks: [] });
  }

  if (!isSpotifyConfigured()) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "A integração com a API do Spotify ainda não foi ativada nas variáveis de ambiente do servidor.",
        tracks: [],
      },
      { status: 503 }
    );
  }

  const token = await getSpotifyAppToken();
  if (!token) {
    return NextResponse.json(
      {
        configured: true,
        error: "Não foi possível autenticar com o Spotify no momento.",
        tracks: [],
      },
      { status: 502 }
    );
  }

  const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track&market=BR&limit=8`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: "Falha ao consultar o catálogo do Spotify.", tracks: [] },
      { status: 502 }
    );
  }

  const data = await res.json();
  const items = data?.tracks?.items || [];
  const tracks = items.map(mapSpotifyTrack);

  return NextResponse.json({
    configured: true,
    tracks,
  });
}
