import { Resend } from "resend";
import nodemailer from "nodemailer";

export type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

function fromAddress() {
  return process.env.EMAIL_FROM || process.env.RESEND_FROM || "Adakeea Grill <onboarding@resend.dev>";
}

function resendKey() {
  return process.env.RESEND_API_KEY?.trim() || "";
}

/** Prefer Resend HTTP API; fall back to Resend SMTP if RESEND_USE_SMTP=true. */
export async function sendEmail(input: SendEmailInput) {
  const key = resendKey();
  if (!key) {
    return { ok: false as const, skipped: true as const, detail: "RESEND_API_KEY lipsește" };
  }

  if (process.env.RESEND_USE_SMTP === "true") {
    return sendViaSmtp(input, key);
  }

  const resend = new Resend(key);
  const result = await resend.emails.send({
    from: fromAddress(),
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
  });

  if (result.error) {
    return { ok: false as const, skipped: false as const, detail: result.error.message };
  }

  return { ok: true as const, skipped: false as const, id: result.data?.id };
}

async function sendViaSmtp(input: SendEmailInput, apiKey: string) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.resend.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== "false",
    auth: {
      user: process.env.SMTP_USER || "resend",
      pass: apiKey,
    },
  });

  try {
    const info = await transporter.sendMail({
      from: fromAddress(),
      to: input.to,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });
    return { ok: true as const, skipped: false as const, id: info.messageId };
  } catch (err) {
    return {
      ok: false as const,
      skipped: false as const,
      detail: err instanceof Error ? err.message : "SMTP send failed",
    };
  }
}

export function isMailConfigured() {
  return Boolean(resendKey());
}
