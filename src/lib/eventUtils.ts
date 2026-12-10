import crypto from "crypto";
import { supabaseAdmin } from "./supabaseAdmin";

export interface EventSettingsRow {
  id: number;
  is_open: boolean;
  manual_override: boolean;
  auto_close_at: string;
  updated_at: string;
  updated_by: string | null;
  spotify_access_token?: string | null;
  spotify_refresh_token?: string | null;
  spotify_token_expires_at?: string | null;
}

export function computeEffectiveOpen(settings: EventSettingsRow): {
  effectivelyOpen: boolean;
  reason: "manual_open" | "manual_closed" | "auto_open" | "auto_closed";
} {
  if (settings.manual_override) {
    return {
      effectivelyOpen: settings.is_open,
      reason: settings.is_open ? "manual_open" : "manual_closed",
    };
  }

  const now = new Date();
  const deadline = new Date(settings.auto_close_at);
  if (now > deadline) {
    return { effectivelyOpen: false, reason: "auto_closed" };
  }

  return {
    effectivelyOpen: settings.is_open,
    reason: settings.is_open ? "auto_open" : "manual_closed",
  };
}

export async function getEventSettings(): Promise<EventSettingsRow> {
  const { data, error } = await supabaseAdmin
    .from("event_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error || !data) {
    return {
      id: 1,
      is_open: true,
      manual_override: false,
      auto_close_at: "2026-12-22T23:59:59-03:00",
      updated_at: new Date().toISOString(),
      updated_by: "sistema",
    };
  }

  return data as EventSettingsRow;
}

export function normalizeGuestName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

export function generatePrivateCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0, O, 1, I para evitar confusão
  const bytes = crypto.randomBytes(8);
  let code = "LYV-";
  for (let i = 0; i < 8; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return code;
}

export function formatDateTimeBR(isoString: string | null | undefined): string {
  if (!isoString) return "-";
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      timeZone: "America/Sao_Paulo",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}
