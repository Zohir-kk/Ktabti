import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { getVisitorHash, trackPageVisit } from "@/lib/analytics";

export async function POST(req: Request) {
  if (isAdminRequest(req)) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  try {
    const body = (await req.json().catch(() => null)) as {
      visitorId?: string;
    } | null;
    const visitorHash = getVisitorHash(req, body?.visitorId);
    await trackPageVisit(visitorHash);
  } catch (err) {
    console.warn("[/api/analytics/visit] tracking skipped:", err);
  }

  return NextResponse.json({ ok: true });
}
