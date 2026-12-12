import { Resend } from "resend";
import nodemailer from "nodemailer";

export type SendEmailInput = {
  /** Primary visible recipient(s). For BCC broadcasts, usually the from mailbox. */
  to: string | string[];
  /** Hidden recipients — each other cannot see who else got the mail. */
  bcc?: string | string[];
  subject: string;
  html: string;
  text?: string;
};

function smtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim(),
  );
}

function resendKey() {
  return process.env.RESEND_API_KEY?.trim() || "";
}

/**
 * Prefer personal mailbox when using SMTP; Resend test sender otherwise.
 */
export function fromAddress() {
  return (
    process.env.EMAIL_FROM?.trim() ||
    process.env.RESEND_FROM?.trim() ||
    (smtpConfigured()
      ? `Adakeea Grill <${process.env.SMTP_USER!.trim()}>`
      : "Adakeea Grill <onboarding@resend.dev>")
  );
}

/** Where guests land when they hit Reply. */
export function replyToAddress() {
  return (
    process.env.EMAIL_REPLY_TO?.trim() ||
    process.env.REPLY_TO?.trim() ||
    fromEmailOnly()
  );
}

/** Bare email from From header. */
export function fromEmailOnly() {
  const raw = fromAddress();
  const match = raw.match(/<([^>]+)>/);
  return (match?.[1] || raw).trim();
}

function asList(value?: string | string[]) {
  if (!value) return [] as string[];
  return (Array.isArray(value) ? value : [value]).map((v) => v.trim()).filter(Boolean);
}

export function isMailConfigured() {
  return smtpConfigured() || Boolean(resendKey());
}

export function mailTransportLabel() {
  if (smtpConfigured()) return "smtp";
  if (resendKey()) return "resend";
  return "none";
}

/** Prefer personal SMTP (Gmail / Workspace / Outlook); else Resend API. */
export async function sendEmail(input: SendEmailInput) {
  if (!isMailConfigured()) {
    return { ok: false as const, skipped: true as const, detail: "SMTP sau RESEND_API_KEY lipsește" };
  }

  const to = asList(input.to);
  const bcc = asList(input.bcc);
  if (!to.length && !bcc.length) {
    return { ok: false as const, skipped: false as const, detail: "Niciun destinatar" };
  }

  const replyTo = replyToAddress();

  if (smtpConfigured() || process.env.RESEND_USE_SMTP === "true") {
    return sendViaSmtp({ ...input, to, bcc, replyTo });
  }

  const resend = new Resend(resendKey());
  const result = await resend.emails.send({
    from: fromAddress(),
    to: to.length ? to : [fromEmailOnly()],
    bcc: bcc.length ? bcc : undefined,
    replyTo,
    subject: input.subject,
    html: input.html,
    text: input.text,
  });

  if (result.error) {
    return { ok: false as const, skipped: false as const, detail: result.error.message };
  }

  return { ok: true as const, skipped: false as const, id: result.data?.id };
}

async function sendViaSmtp(input: {
  to: string[];
  bcc: string[];
  replyTo: string;
  subject: string;
  html: string;
  text?: string;
}) {
  const host = process.env.SMTP_HOST?.trim() || "smtp.resend.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE === "true" ||
    (process.env.SMTP_SECURE !== "false" && port === 465);
  const user = process.env.SMTP_USER?.trim() || (smtpConfigured() ? "" : "resend");
  const pass =
    process.env.SMTP_PASS?.trim() ||
    (process.env.RESEND_USE_SMTP === "true" ? resendKey() : "");

  if (!user || !pass) {
    return {
      ok: false as const,
      skipped: false as const,
      detail: "SMTP_USER / SMTP_PASS incomplete",
    };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  try {
    const info = await transporter.sendMail({
      from: fromAddress(),
      to: input.to.length ? input.to.join(", ") : fromEmailOnly(),
      bcc: input.bcc.length ? input.bcc.join(", ") : undefined,
      replyTo: input.replyTo,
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
