import { NextResponse } from "next/server";
import {
  getSpotifyAppToken,
  isSpotifyConfigured,
  mapSpotifyTrack,
  SPOTIFY_PLAYLIST_ID,
} from "@/lib/spotify";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSpotifyConfigured()) {
    return NextResponse.json({
      configured: false,
      explanation:
        "Conecte o Spotify Client ID e Client Secret no servidor para carregar recomendações baseadas na playlist oficial da Lyvia.",
      seedArtists: [],
      tracks: [],
    });
  }

  const token = await getSpotifyAppToken();
  if (!token) {
    return NextResponse.json({
      configured: true,
      explanation: "Não foi possível conectar ao Spotify agora.",
      seedArtists: [],
      tracks: [],
    });
  }

  // 1. Lê as faixas reais da playlist oficial da Lyvia
  const plRes = await fetch(
    `https://api.spotify.com/v1/playlists/${SPOTIFY_PLAYLIST_ID}/tracks?market=BR&limit=30`,
    {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: 300 },
    }
  );

  if (!plRes.ok) {
    return NextResponse.json({
      configured: true,
      explanation:
        "Não foi possível ler os detalhes públicos da playlist no Spotify no momento.",
      seedArtists: [],
      tracks: [],
    });
  }

  const plData = await plRes.json();
  const playlistItems = (plData?.items || [])
    .map((item: any) => item?.track)
    .filter((t: any) => t && t.id);

  const existingIds = new Set<string>(playlistItems.map((t: any) => t.id));

  // Extrai os artistas mais frequentes da playlist da Lyvia
  const artistCounts = new Map<string, number>();
  for (const track of playlistItems) {
    for (const artist of track.artists || []) {
      if (artist?.name) {
        artistCounts.set(artist.name, (artistCounts.get(artist.name) || 0) + 1);
      }
    }
  }

  const topArtists = Array.from(artistCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);

  if (topArtists.length === 0) {
    return NextResponse.json({
      configured: true,
      explanation:
        "A playlist oficial ainda não possui faixas suficientes para gerar recomendações por artista.",
      seedArtists: [],
      tracks: [],
    });
  }

  // 2. Busca outras faixas reais desses mesmos artistas presentes na playlist
  // Nota transparente: o Spotify descontinuou o endpoint /v1/recommendations para apps novos,
  // então usamos busca real pelos artistas principais da playlist da Lyvia.
  const recommendedMap = new Map<string, ReturnType<typeof mapSpotifyTrack>>();

  for (const artistName of topArtists) {
    const searchRes = await fetch(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(`artist:"${artistName}"`)}&type=track&market=BR&limit=5`,
      {
        headers: { Authorization: `Bearer ${token}` },
        next: { revalidate: 300 },
      }
    );

    if (searchRes.ok) {
      const sData = await searchRes.json();
      for (const rawTrack of sData?.tracks?.items || []) {
        if (rawTrack?.id && !existingIds.has(rawTrack.id) && !recommendedMap.has(rawTrack.id)) {
          recommendedMap.set(rawTrack.id, mapSpotifyTrack(rawTrack));
        }
      }
    }
  }

  return NextResponse.json({
    configured: true,
    explanation: `Sugestões reais buscadas no Spotify a partir dos artistas presentes na playlist oficial da Lyvia (${topArtists.join(", ")}), filtrando músicas que já estão na lista.`,
    seedArtists: topArtists,
    tracks: Array.from(recommendedMap.values()).slice(0, 6),
  });
}
