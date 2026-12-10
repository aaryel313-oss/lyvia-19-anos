import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, getAuthenticatedAdmin, logAdminAction } from "@/lib/adminAuth";

export async function POST() {
  const admin = await getAuthenticatedAdmin();
  if (admin) {
    await logAdminAction(admin.email, "Logout do painel administrativo");
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return res;
}
