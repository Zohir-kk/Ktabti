import nodemailer from "nodemailer";

function getSmtpConfig() {
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || "465");
  return { user, pass, host, port };
}

function createSmtpTransport(
  host: string,
  port: number,
  user: string,
  pass: string
) {
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

export async function sendTrialInviteEmail(params: {
  toEmail: string;
  trialCode: string;
  activationUrl: string;
  maxEvaluations: number | null;
  expiresAt: number;
}): Promise<{ sentVia: "smtp" | "dev_console" }> {
  const { user, pass, host, port } = getSmtpConfig();
  const quotaLabel =
    params.maxEvaluations === null
      ? "Unlimited evaluations"
      : `${params.maxEvaluations} essay evaluations`;
  const expiresLabel = new Date(params.expiresAt).toLocaleDateString();

  if (!user || !pass) {
    if (process.env.NODE_ENV !== "production") {
      console.info(
        `\n[QalamAI Trial Invite] To: ${params.toEmail} | Key: ${params.trialCode} | Link: ${params.activationUrl}\n`
      );
      return { sentVia: "dev_console" };
    }
    throw new Error(
      "Email sending is not configured (missing SMTP_USER / SMTP_PASS)."
    );
  }

  const transporter = createSmtpTransport(host, port, user, pass);

  await transporter.sendMail({
    from: `"QalamAI Coach" <${user}>`,
    to: params.toEmail,
    subject: `Your QalamAI BAC English Coach Trial Key: ${params.trialCode}`,
    text: `You have been invited to try QalamAI (Algerian Lycée & BAC English Writing Coach)!\n\nYour personal trial key: ${params.trialCode}\nQuota: ${quotaLabel} (valid until ${expiresLabel})\n\nActivate it with your email here:\n${params.activationUrl}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 22px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #0A382C; margin-top: 0;">QalamAI — Your BAC Writing Coach Trial</h2>
        <p style="color: #334155; font-size: 14px;">Use your personal trial key below to unlock <strong>${quotaLabel}</strong> (valid until ${expiresLabel}):</p>
        <div style="font-size: 24px; font-weight: bold; letter-spacing: 3px; text-align: center; padding: 14px; background: #f8fafc; border-radius: 8px; color: #0F172A; margin: 16px 0; border: 1px solid #e2e8f0;">
          ${params.trialCode}
        </div>
        <p style="text-align: center; margin: 20px 0;">
          <a href="${params.activationUrl}" style="display: inline-block; background: #0A382C; color: #ffffff; text-decoration: none; font-weight: bold; padding: 12px 22px; border-radius: 8px; font-size: 14px;">
            Activate My Trial
          </a>
        </p>
        <p style="color: #64748b; font-size: 12px;">This trial key is linked exclusively to ${params.toEmail}.</p>
      </div>
    `,
  });

  return { sentVia: "smtp" };
}

export async function sendAdminActivationAlert(params: {
  code: string;
  studentEmail: string;
  label?: string;
  maxEvaluations: number | null;
  activatedAt: number;
}): Promise<void> {
  const { user, pass, host, port } = getSmtpConfig();
  const notifyTo =
    process.env.ADMIN_NOTIFY_EMAIL?.trim() || process.env.SMTP_USER?.trim();

  const quotaLabel =
    params.maxEvaluations === null
      ? "Unlimited"
      : `${params.maxEvaluations} evals`;

  if (!user || !pass || !notifyTo) {
    console.info(
      `[QalamAI Admin Alert] Student ${params.studentEmail} activated trial key ${params.code} (${quotaLabel}).`
    );
    return;
  }

  const transporter = createSmtpTransport(host, port, user, pass);

  await transporter.sendMail({
    from: `"QalamAI Alerts" <${user}>`,
    to: notifyTo,
    subject: `New Trial Activated: ${params.code} (${params.studentEmail})`,
    text: `A student just activated a QalamAI trial key.\n\nKey: ${params.code}\nStudent Email: ${params.studentEmail}\nLabel: ${params.label || "-"}\nQuota: ${quotaLabel}\nTime: ${new Date(params.activatedAt).toLocaleString()}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 18px; border: 1px solid #e2e8f0; border-radius: 10px;">
        <h3 style="color: #0A382C; margin-top: 0;">Student Trial Activated</h3>
        <p style="font-size: 14px; color: #334155;">
          <strong>${params.studentEmail}</strong> activated trial key <strong>${params.code}</strong>.
        </p>
        <ul style="font-size: 13px; color: #475569; padding-left: 18px;">
          <li>Label: ${params.label || "None"}</li>
          <li>Quota: ${quotaLabel}</li>
          <li>Activated: ${new Date(params.activatedAt).toLocaleString()}</li>
        </ul>
      </div>
    `,
  });
}
