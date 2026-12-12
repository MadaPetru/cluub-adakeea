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

/**
 * From must be a Resend-allowed sender.
 * Without a verified domain, use onboarding@resend.dev.
 */
export function fromAddress() {
  return (
    process.env.EMAIL_FROM?.trim() ||
    process.env.RESEND_FROM?.trim() ||
    "Adakeea Grill <onboarding@resend.dev>"
  );
}

/** Where guests land when they hit Reply (can be your personal inbox). */
export function replyToAddress() {
  return (
    process.env.EMAIL_REPLY_TO?.trim() ||
    process.env.REPLY_TO?.trim() ||
    "mada.petru@digitalexplorer.ro"
  );
}

/** Bare email from From header, e.g. for To-on-archive / BCC campaigns. */
export function fromEmailOnly() {
  const raw = fromAddress();
  const match = raw.match(/<([^>]+)>/);
  return (match?.[1] || raw).trim();
}

function resendKey() {
  return process.env.RESEND_API_KEY?.trim() || "";
}

function asList(value?: string | string[]) {
  if (!value) return [] as string[];
  return (Array.isArray(value) ? value : [value]).map((v) => v.trim()).filter(Boolean);
}

/** Prefer Resend HTTP API; fall back to Resend SMTP if RESEND_USE_SMTP=true. */
export async function sendEmail(input: SendEmailInput) {
  const key = resendKey();
  if (!key) {
    return { ok: false as const, skipped: true as const, detail: "RESEND_API_KEY lipsește" };
  }

  const to = asList(input.to);
  const bcc = asList(input.bcc);
  if (!to.length && !bcc.length) {
    return { ok: false as const, skipped: false as const, detail: "Niciun destinatar" };
  }

  const replyTo = replyToAddress();

  if (process.env.RESEND_USE_SMTP === "true") {
    return sendViaSmtp({ ...input, to, bcc, replyTo }, key);
  }

  const resend = new Resend(key);
  const result = await resend.emails.send({
    from: fromAddress(),
    // Resend requires at least one `to`; for BCC blasts we archive to the from mailbox.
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

async function sendViaSmtp(
  input: {
    to: string[];
    bcc: string[];
    replyTo: string;
    subject: string;
    html: string;
    text?: string;
  },
  apiKey: string,
) {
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

export function isMailConfigured() {
  return Boolean(resendKey());
}
