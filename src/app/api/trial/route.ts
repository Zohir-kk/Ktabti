import { NextResponse } from "next/server";
import { z } from "zod";
import { sendAdminActivationAlert } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  activateTrialDirectly,
  createTrialCookieValue,
  getTrialSessionFromRequest,
  TRIAL_COOKIE_NAME,
} from "@/lib/trials";

const DirectActivateSchema = z.object({
  code: z.string().trim().min(4, "Enter a valid trial key.").max(40),
  email: z.string().trim().email("Enter a valid email address.").max(160),
});

export async function GET(req: Request) {
  try {
    const trial = await getTrialSessionFromRequest(req);
    if (!trial) {
      return NextResponse.json({ active: false });
    }
    return NextResponse.json({
      active: true,
      trial: {
        code: trial.code,
        email: trial.boundEmail,
        usedEvaluations: trial.usedEvaluations,
        maxEvaluations: trial.maxEvaluations,
        expiresAt: trial.expiresAt,
      },
    });
  } catch {
    return NextResponse.json({ active: false });
  }
}

export async function POST(req: Request) {
  try {
    const ip = getClientIp(req);
    const rate = await checkRateLimit("otp", ip);
    if (!rate.success) {
      return NextResponse.json(
        { error: "Too many activation attempts. Please wait a bit and retry." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = DirectActivateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid key or email." },
        { status: 400 }
      );
    }

    const result = await activateTrialDirectly(
      parsed.data.code,
      parsed.data.email
    );
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    const { trial, isFirstActivation } = result;

    if (isFirstActivation) {
      try {
        await sendAdminActivationAlert({
          code: trial.code,
          studentEmail: trial.boundEmail || parsed.data.email,
          label: trial.label,
          maxEvaluations: trial.maxEvaluations,
          activatedAt: trial.activatedAt || Date.now(),
        });
      } catch (alertErr) {
        console.warn("[/api/trial] Admin email alert failed:", alertErr);
      }
    }

    const res = NextResponse.json({
      active: true,
      trial: {
        code: trial.code,
        email: trial.boundEmail,
        usedEvaluations: trial.usedEvaluations,
        maxEvaluations: trial.maxEvaluations,
        expiresAt: trial.expiresAt,
      },
    });

    const maxAge = Math.max(
      60,
      Math.ceil((trial.expiresAt - Date.now()) / 1000)
    );

    res.cookies.set({
      name: TRIAL_COOKIE_NAME,
      value: createTrialCookieValue(
        trial.code,
        trial.boundEmail || parsed.data.email
      ),
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge,
    });

    return res;
  } catch (err) {
    console.error("[/api/trial] activation error:", err);
    return NextResponse.json(
      { error: "Could not activate trial key." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ active: false });
  res.cookies.set({
    name: TRIAL_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
