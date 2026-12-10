import { cookies } from "next/headers";
import { supabaseAdmin } from "./supabaseAdmin";

export const ADMIN_COOKIE_NAME = "lyvia_admin_token";

// Proteção simples contra força bruta em memória por instância
const loginAttempts = new Map<string, { count: number; lockedUntil: number }>();

export function checkRateLimit(identifier: string): { allowed: boolean; waitSeconds?: number } {
  const now = Date.now();
  const record = loginAttempts.get(identifier);
  if (!record) return { allowed: true };

  if (record.lockedUntil > now) {
    return {
      allowed: false,
      waitSeconds: Math.ceil((record.lockedUntil - now) / 1000),
    };
  }

  if (record.lockedUntil <= now && record.count >= 5) {
    loginAttempts.delete(identifier);
  }
  return { allowed: true };
}

export function registerFailedLogin(identifier: string) {
  const now = Date.now();
  const record = loginAttempts.get(identifier) || { count: 0, lockedUntil: 0 };
  record.count += 1;
  if (record.count >= 5) {
    record.lockedUntil = now + 5 * 60 * 1000; // 5 minutos de bloqueio
  }
  loginAttempts.set(identifier, record);
}

export function clearFailedLogins(identifier: string) {
  loginAttempts.delete(identifier);
}

export async function getAuthenticatedAdmin() {
  const cookieStore = cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data?.user) {
    return null;
  }

  return {
    id: data.user.id,
    email: data.user.email || "admin",
    token,
  };
}

export async function logAdminAction(
  adminEmail: string,
  action: string,
  details?: Record<string, unknown>
) {
  await supabaseAdmin.from("admin_logs").insert({
    admin_email: adminEmail,
    action,
    details: details || {},
  });
}
