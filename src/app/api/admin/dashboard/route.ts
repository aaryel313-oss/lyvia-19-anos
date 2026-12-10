import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/adminAuth";
import { computeEffectiveOpen, getEventSettings } from "@/lib/eventUtils";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isSpotifyConfigured } from "@/lib/spotify";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const [settings, guestsRes, songsRes, logsRes] = await Promise.all([
    getEventSettings(),
    supabaseAdmin
      .from("guests")
      .select("*")
      .order("confirmed_at", { ascending: false }),
    supabaseAdmin
      .from("song_suggestions")
      .select("*")
      .order("created_at", { ascending: false }),
    supabaseAdmin
      .from("admin_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(80),
  ]);

  const effective = computeEffectiveOpen(settings);
  const guests = guestsRes.data || [];
  const songs = songsRes.data || [];
  const logs = logsRes.data || [];

  const activeCount = guests.filter((g) => g.status === "confirmed").length;
  const cancelledCount = guests.filter((g) => g.status === "cancelled").length;
  const pendingSongs = songs.filter((s) => s.status === "pending").length;
  const approvedSongs = songs.filter((s) =>
    ["approved", "added", "manual_pending"].includes(s.status)
  ).length;
  const rejectedSongs = songs.filter((s) =>
    ["rejected", "removed"].includes(s.status)
  ).length;

  return NextResponse.json({
    adminEmail: admin.email,
    settings: {
      isOpen: effective.effectivelyOpen,
      rawIsOpen: settings.is_open,
      manualOverride: settings.manual_override,
      reason: effective.reason,
      autoCloseAt: settings.auto_close_at,
      updatedAt: settings.updated_at,
      updatedBy: settings.updated_by,
      spotifyConfigured: isSpotifyConfigured(),
      spotifyOwnerConnected: Boolean(settings.spotify_refresh_token),
    },
    summary: {
      totalGuests: guests.length,
      activeGuests: activeCount,
      cancelledGuests: cancelledCount,
      pendingSongs,
      approvedSongs,
      rejectedSongs,
    },
    guests,
    songs,
    logs,
  });
}
