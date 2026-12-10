import { NextResponse } from "next/server";
import { computeEffectiveOpen, getEventSettings } from "@/lib/eventUtils";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getEventSettings();
  const effective = computeEffectiveOpen(settings);

  return NextResponse.json({
    isOpen: effective.effectivelyOpen,
    reason: effective.reason,
    autoCloseAt: settings.auto_close_at,
  });
}
