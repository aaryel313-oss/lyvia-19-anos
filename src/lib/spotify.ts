import { supabaseAdmin } from "./supabaseAdmin";
import { getEventSettings } from "./eventUtils";

const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID || "";
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET || "";
export const SPOTIFY_PLAYLIST_ID =
  process.env.SPOTIFY_PLAYLIST_ID || "1UAcPadiiIKiztEzTMKt0T";

export function isSpotifyConfigured(): boolean {
  return Boolean(SPOTIFY_CLIENT_ID && SPOTIFY_CLIENT_SECRET);
}

// Token de aplicação (Client Credentials) para buscar faixas e ler playlist pública
export async function getSpotifyAppToken(): Promise<string | null> {
  if (!isSpotifyConfigured()) return null;

  const basic = Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString("base64");
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("Erro ao obter token de app do Spotify:", await res.text());
    return null;
  }

  const data = await res.json();
  return data.access_token || null;
}

// Token OAuth da proprietária da playlist (Lyvia) para adicionar/remover faixas
export async function getOwnerSpotifyAccessToken(): Promise<string | null> {
  if (!isSpotifyConfigured()) return null;
  const settings = await getEventSettings();

  if (!settings.spotify_refresh_token) {
    return null;
  }

  const expiresAt = settings.spotify_token_expires_at
    ? new Date(settings.spotify_token_expires_at).getTime()
    : 0;

  if (settings.spotify_access_token && expiresAt - Date.now() > 60_000) {
    return settings.spotify_access_token;
  }

  // Renova o access_token usando o refresh_token salvo no banco
  const basic = Buffer.from(`${SPOTIFY_CLIENT_ID}:${SPOTIFY_CLIENT_SECRET}`).toString("base64");
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basic}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: settings.spotify_refresh_token,
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    console.error("Erro ao renovar token OAuth do Spotify:", await res.text());
    return null;
  }

  const data = await res.json();
  const newExpiresAt = new Date(Date.now() + (data.expires_in || 3600) * 1000).toISOString();

  await supabaseAdmin
    .from("event_settings")
    .update({
      spotify_access_token: data.access_token,
      spotify_refresh_token: data.refresh_token || settings.spotify_refresh_token,
      spotify_token_expires_at: newExpiresAt,
    })
    .eq("id", 1);

  return data.access_token;
}

export interface SpotifyTrackItem {
  id: string;
  name: string;
  artists: string;
  album: string;
  coverUrl: string | null;
  previewUrl: string | null;
  spotifyUrl: string;
  explicit: boolean;
}

export function mapSpotifyTrack(raw: any): SpotifyTrackItem {
  const images = raw?.album?.images || [];
  const coverUrl = images[1]?.url || images[0]?.url || null;
  const artists = Array.isArray(raw?.artists)
    ? raw.artists.map((a: any) => a.name).join(", ")
    : "Artista desconhecido";

  return {
    id: raw.id,
    name: raw.name,
    artists,
    album: raw?.album?.name || "",
    coverUrl,
    previewUrl: raw.preview_url || null,
    spotifyUrl: raw?.external_urls?.spotify || `https://open.spotify.com/track/${raw.id}`,
    explicit: Boolean(raw.explicit),
  };
}

export async function addTrackToLyviaPlaylist(trackId: string): Promise<{
  ok: boolean;
  reason?: string;
}> {
  if (!isSpotifyConfigured()) {
    return {
      ok: false,
      reason: "Credenciais SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET não configuradas no servidor.",
    };
  }

  const ownerToken = await getOwnerSpotifyAccessToken();
  if (!ownerToken) {
    return {
      ok: false,
      reason: "A conta Spotify da Lyvia ainda não foi conectada via OAuth no painel administrativo.",
    };
  }

  const res = await fetch(
    `https://api.spotify.com/v1/playlists/${SPOTIFY_PLAYLIST_ID}/tracks`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${ownerToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        uris: [`spotify:track:${trackId}`],
      }),
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    return {
      ok: false,
      reason: `Spotify recusou a inclusão (${res.status}): verifique se a conta conectada é proprietária ou colaboradora da playlist.`,
    };
  }

  return { ok: true };
}

export async function removeTrackFromLyviaPlaylist(trackId: string): Promise<{
  ok: boolean;
  reason?: string;
}> {
  const ownerToken = await getOwnerSpotifyAccessToken();
  if (!ownerToken) {
    return {
      ok: false,
      reason: "Conta Spotify da proprietária não conectada via OAuth.",
    };
  }

  const res = await fetch(
    `https://api.spotify.com/v1/playlists/${SPOTIFY_PLAYLIST_ID}/tracks`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${ownerToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tracks: [{ uri: `spotify:track:${trackId}` }],
      }),
    }
  );

  if (!res.ok) {
    return {
      ok: false,
      reason: `Não foi possível remover automaticamente do Spotify (HTTP ${res.status}).`,
    };
  }

  return { ok: true };
}
