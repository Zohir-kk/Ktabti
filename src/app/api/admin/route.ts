import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  getAdminCookieToken,
  isAdminRequest,
  verifyAdminPasscode,
} from "@/lib/admin-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function GET(req: Request) {
  return NextResponse.json({
    isUnlimited: isAdminRequest(req),
    configured: Boolean(process.env.ADMIN_BYPASS_KEY?.trim()),
  });
}

export async function POST(req: Request) {
  const secret = process.env.ADMIN_BYPASS_KEY?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "Admin access is not configured on the server." },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  const rate = await checkRateLimit("admin", ip, false);
  if (!rate.success) {
    return NextResponse.json(
      {
        error:
          "Too many admin sign-in attempts. Please wait 15 minutes before retrying.",
        reset: rate.reset,
      },
      {
        status: 429,
        headers: {
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(rate.reset),
        },
      }
    );
  }

  const body = (await req.json().catch(() => null)) as {
    passcode?: unknown;
  } | null;
  const passcode = typeof body?.passcode === "string" ? body.passcode : "";

  if (!verifyAdminPasscode(passcode)) {
    return NextResponse.json(
      { error: "Invalid admin passcode." },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ isUnlimited: true });
  res.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: getAdminCookieToken(secret),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ isUnlimited: false });
  res.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
