import { createHmac, timingSafeEqual } from "crypto";

export const ADMIN_COOKIE_NAME = "qalamai_admin";

function getAdminSecret(): string | null {
  const secret = process.env.ADMIN_BYPASS_KEY?.trim();
  return secret ? secret : null;
}

export function getAdminCookieToken(secret: string): string {
  return createHmac("sha256", secret)
    .update("qalamai:unlimited:v1")
    .digest("hex");
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function verifyAdminPasscode(passcode: string): boolean {
  const secret = getAdminSecret();
  if (!secret || !passcode) return false;
  return safeEqualStrings(passcode.trim(), secret);
}

function parseCookieHeader(
  header: string | null,
  name: string
): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

export function isAdminRequest(req: Request): boolean {
  const secret = getAdminSecret();
  if (!secret) return false;
  const cookieVal = parseCookieHeader(
    req.headers.get("cookie"),
    ADMIN_COOKIE_NAME
  );
  if (!cookieVal) return false;
  const expected = getAdminCookieToken(secret);
  return safeEqualStrings(cookieVal, expected);
}
