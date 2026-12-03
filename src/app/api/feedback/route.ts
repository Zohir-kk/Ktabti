import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { FeedbackSubmissionSchema, saveUserFeedback } from "@/lib/feedback";
import { sendUserFeedbackAlert } from "@/lib/mailer";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const rawBody = await req.json().catch(() => null);
    const parsed = FeedbackSubmissionSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please provide valid feedback before submitting.",
        },
        { status: 400 }
      );
    }

    const ip = getClientIp(req);
    const isUnlimited = isAdminRequest(req);
    const rate = await checkRateLimit("feedback", ip, isUnlimited);

    if (!rate.success) {
      return NextResponse.json(
        {
          error:
            "You have sent several feedback messages recently. Please wait a bit before sending another.",
        },
        { status: 429 }
      );
    }

    const { item, storedIn } = await saveUserFeedback(parsed.data);

    let emailSent = false;
    try {
      const mailResult = await sendUserFeedbackAlert(item);
      emailSent = mailResult.sentVia === "smtp";
    } catch (mailErr) {
      console.error("[/api/feedback] email alert error:", mailErr);
    }

    if (storedIn === "email_only" && !emailSent) {
      return NextResponse.json(
        {
          error:
            "Feedback storage is not configured on this server (missing Redis or SMTP).",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({ ok: true, id: item.id }, { status: 201 });
  } catch (err) {
    console.error("[/api/feedback] error:", err);
    return NextResponse.json(
      { error: "Failed to submit feedback. Please try again." },
      { status: 500 }
    );
  }
}
