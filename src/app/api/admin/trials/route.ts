import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminRequest } from "@/lib/admin-auth";
import { sendTrialInviteEmail } from "@/lib/mailer";
import {
  createTrialKey,
  listTrialKeys,
  revokeTrialKey,
  updateTrialKey,
  type TrialSummary,
} from "@/lib/trials";

const CreateTrialSchema = z.object({
  customCode: z.string().trim().max(24).optional(),
  studentEmail: z
    .string()
    .trim()
    .email("Enter a valid student email address.")
    .max(160)
    .optional(),
  sendEmail: z.boolean().optional().default(true),
  label: z.string().trim().max(60).optional(),
  maxEvaluations: z
    .number()
    .int()
    .min(1)
    .max(500)
    .nullable()
    .default(10),
  daysValid: z.number().int().min(1).max(90).default(14),
  count: z.number().int().min(1).max(20).default(1),
});

const UpdateTrialSchema = z.object({
  code: z.string().trim().min(4).max(40),
  label: z.string().trim().max(60).nullable().optional(),
  studentEmail: z
    .union([
      z.literal(""),
      z.string().trim().email("Enter a valid student email address.").max(160),
    ])
    .nullable()
    .optional(),
  maxEvaluations: z
    .number()
    .int()
    .min(1)
    .max(500)
    .nullable()
    .optional(),
  expiresAt: z.number().finite().optional(),
  resetUsage: z.boolean().optional(),
});

export async function GET(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const trials = await listTrialKeys();
    return NextResponse.json({ trials });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to load trial keys.",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json().catch(() => null);
    const parsed = CreateTrialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid trial parameters." },
        { status: 400 }
      );
    }

    const {
      count,
      customCode,
      studentEmail,
      sendEmail,
      label,
      maxEvaluations,
      daysValid,
    } = parsed.data;
    const created: TrialSummary[] = [];
    for (let i = 0; i < count; i++) {
      const itemLabel =
        count > 1 && label ? `${label} #${i + 1}` : label;
      const trial = await createTrialKey({
        customCode: count === 1 ? customCode : undefined,
        studentEmail: count === 1 ? studentEmail : undefined,
        label: itemLabel,
        maxEvaluations,
        daysValid,
      });
      created.push(trial);
    }

    let emailDelivery: { sentVia: "smtp" | "dev_console" } | { error: string } | null =
      null;
    if (count === 1 && studentEmail && sendEmail && created[0]) {
      const origin = new URL(req.url).origin;
      const activationUrl = `${origin}/?trial=${encodeURIComponent(created[0].code)}&email=${encodeURIComponent(studentEmail)}`;
      try {
        emailDelivery = await sendTrialInviteEmail({
          toEmail: studentEmail,
          trialCode: created[0].code,
          activationUrl,
          maxEvaluations: created[0].maxEvaluations,
          expiresAt: created[0].expiresAt,
        });
      } catch (mailErr) {
        emailDelivery = {
          error:
            mailErr instanceof Error
              ? mailErr.message
              : "Could not send invite email.",
        };
      }
    }

    return NextResponse.json(
      { trial: created[0], trials: created, emailDelivery },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to create trial key.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json().catch(() => null);
    const parsed = UpdateTrialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const trial = await updateTrialKey(parsed.data);
    return NextResponse.json({ trial });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to update trial key.",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!isAdminRequest(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json().catch(() => null)) as {
      code?: string;
    } | null;
    if (!body?.code) {
      return NextResponse.json(
        { error: "Missing trial key code." },
        { status: 400 }
      );
    }
    await revokeTrialKey(body.code);
    return NextResponse.json({ revoked: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to revoke trial key.",
      },
      { status: 500 }
    );
  }
}
