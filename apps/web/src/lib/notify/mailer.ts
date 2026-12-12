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

export function fromAddress() {
  return (
    process.env.EMAIL_FROM?.trim() ||
    (smtpConfigured()
      ? `Adakeea Grill <${process.env.SMTP_USER!.trim()}>`
      : "Adakeea Grill")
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
  return smtpConfigured();
}

export function mailTransportLabel() {
  return smtpConfigured() ? "smtp" : "none";
}

/** Send via personal SMTP (Gmail App Password / Workspace / Outlook). */
export async function sendEmail(input: SendEmailInput) {
  if (!isMailConfigured()) {
    return { ok: false as const, skipped: true as const, detail: "SMTP (HOST/USER/PASS) lipsește" };
  }

  const to = asList(input.to);
  const bcc = asList(input.bcc);
  if (!to.length && !bcc.length) {
    return { ok: false as const, skipped: false as const, detail: "Niciun destinatar" };
  }

  const host = process.env.SMTP_HOST!.trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const secure =
    process.env.SMTP_SECURE === "true" ||
    (process.env.SMTP_SECURE !== "false" && port === 465);
  const user = process.env.SMTP_USER!.trim();
  const pass = process.env.SMTP_PASS!.trim();

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  try {
    const info = await transporter.sendMail({
      from: fromAddress(),
      to: to.length ? to.join(", ") : fromEmailOnly(),
      bcc: bcc.length ? bcc.join(", ") : undefined,
      replyTo: replyToAddress(),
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
