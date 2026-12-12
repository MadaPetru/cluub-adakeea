import { prisma } from "@/lib/db";
import {
  applyPlaceholders,
  eventTemplateVars,
  formatEventText,
  formatMenuText,
  menuTemplateVars,
} from "@/lib/notify/format-blocks";
import { fromEmailOnly, isMailConfigured, sendEmail } from "@/lib/notify/mailer";
import { sendPushToDevices } from "@/lib/notify/push";
import { getEmailTemplate } from "@/lib/notify/templates";
import { EMAIL_TEMPLATE_KEYS } from "@/lib/notify/template-keys";
import { SITE_NAME } from "@/lib/site";

/** Resend-friendly BCC batch size (keeps other recipients hidden). */
const BCC_BATCH = 40;

type MenuPayload = Parameters<typeof menuTemplateVars>[0];
type EventPayload = Parameters<typeof eventTemplateVars>[0];

function uniqueEmails(users: Array<{ email: string }>) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const u of users) {
    const email = u.email.trim().toLowerCase();
    if (!email || seen.has(email)) continue;
    seen.add(email);
    out.push(u.email.trim());
  }
  return out;
}

async function sendBccBatches(input: {
  recipients: string[];
  subject: string;
  html: string;
  text: string;
}) {
  let emailSent = 0;
  let emailFailed = 0;
  let emailDetail = "";

  for (let i = 0; i < input.recipients.length; i += BCC_BATCH) {
    const bcc = input.recipients.slice(i, i + BCC_BATCH);
    // All app users in BCC so they cannot see each other.
    // To = From mailbox (Resend requires a To; archive copy only).
    const result = await sendEmail({
      to: fromEmailOnly(),
      bcc,
      subject: input.subject,
      html: input.html,
      text: input.text,
    });
    if (result.ok) emailSent += bcc.length;
    else {
      emailFailed += bcc.length;
      if (!emailDetail && "detail" in result) emailDetail = result.detail || "";
    }
  }

  return { emailSent, emailFailed, emailDetail };
}

export async function broadcastMenuCreated(menu: MenuPayload & { id?: string }) {
  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
  const restaurantName = restaurant?.name || SITE_NAME;
  const template = await getEmailTemplate(EMAIL_TEMPLATE_KEYS.MENU_CREATED);
  const users = await prisma.user.findMany({
    where: { emailOptIn: true, email: { not: "" } },
    select: { id: true, email: true, name: true },
  });
  const recipients = uniqueEmails(users);

  let emailSent = 0;
  let emailFailed = 0;
  let emailDetail = "";

  if (!isMailConfigured()) {
    emailDetail = "RESEND_API_KEY lipsește";
    await prisma.notificationLog.create({
      data: {
        channel: "email",
        kind: EMAIL_TEMPLATE_KEYS.MENU_CREATED,
        refId: menu.id,
        status: "skipped",
        detail: emailDetail,
      },
    });
  } else if (!recipients.length) {
    emailDetail = "Niciun destinatar cu emailOptIn";
    await prisma.notificationLog.create({
      data: {
        channel: "email",
        kind: EMAIL_TEMPLATE_KEYS.MENU_CREATED,
        refId: menu.id,
        status: "skipped",
        detail: emailDetail,
      },
    });
  } else {
    // One shared body for BCC (no per-recipient name — privacy over personalization).
    const vars = menuTemplateVars(menu, { restaurantName, guestName: null });
    const subject = applyPlaceholders(template.subject, vars);
    const html = applyPlaceholders(template.htmlBody, vars);
    const text = `${subject}\n\n${formatMenuText(menu)}\n\n${vars.menu_url}`;
    const result = await sendBccBatches({ recipients, subject, html, text });
    emailSent = result.emailSent;
    emailFailed = result.emailFailed;
    emailDetail = result.emailDetail;

    await prisma.notificationLog.create({
      data: {
        channel: "email",
        kind: EMAIL_TEMPLATE_KEYS.MENU_CREATED,
        refId: menu.id,
        status: emailFailed && !emailSent ? "error" : "ok",
        detail: emailDetail,
        sentCount: emailSent,
        failCount: emailFailed,
      },
    });
  }

  const push = await sendPushToDevices({
    title: `Meniul zilei — ${restaurantName}`,
    body: menu.title,
    url: "/menu",
  });
  await prisma.notificationLog.create({
    data: {
      channel: "push",
      kind: EMAIL_TEMPLATE_KEYS.MENU_CREATED,
      refId: menu.id,
      status: push.skipped ? "skipped" : push.failed && !push.sent ? "error" : "ok",
      detail: push.detail || "",
      sentCount: push.sent,
      failCount: push.failed,
    },
  });

  return {
    email: {
      sent: emailSent,
      failed: emailFailed,
      recipients: recipients.length,
      detail: emailDetail || undefined,
      configured: isMailConfigured(),
    },
    push,
  };
}

export async function broadcastEventCreated(event: EventPayload & { id?: string }) {
  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
  const restaurantName = restaurant?.name || SITE_NAME;
  const template = await getEmailTemplate(EMAIL_TEMPLATE_KEYS.EVENT_CREATED);
  const users = await prisma.user.findMany({
    where: { emailOptIn: true, email: { not: "" } },
    select: { id: true, email: true, name: true },
  });
  const recipients = uniqueEmails(users);

  let emailSent = 0;
  let emailFailed = 0;
  let emailDetail = "";

  if (!isMailConfigured()) {
    emailDetail = "RESEND_API_KEY lipsește";
    await prisma.notificationLog.create({
      data: {
        channel: "email",
        kind: EMAIL_TEMPLATE_KEYS.EVENT_CREATED,
        refId: event.id,
        status: "skipped",
        detail: emailDetail,
      },
    });
  } else if (!recipients.length) {
    emailDetail = "Niciun destinatar cu emailOptIn";
    await prisma.notificationLog.create({
      data: {
        channel: "email",
        kind: EMAIL_TEMPLATE_KEYS.EVENT_CREATED,
        refId: event.id,
        status: "skipped",
        detail: emailDetail,
      },
    });
  } else {
    const vars = eventTemplateVars(event, {
      restaurantName,
      fallbackLocation: restaurant?.address,
      guestName: null,
    });
    const subject = applyPlaceholders(template.subject, vars);
    const html = applyPlaceholders(template.htmlBody, vars);
    const text = `${subject}\n\n${formatEventText(event, restaurant?.address)}\n\n${vars.event_url}`;
    const result = await sendBccBatches({ recipients, subject, html, text });
    emailSent = result.emailSent;
    emailFailed = result.emailFailed;
    emailDetail = result.emailDetail;

    await prisma.notificationLog.create({
      data: {
        channel: "email",
        kind: EMAIL_TEMPLATE_KEYS.EVENT_CREATED,
        refId: event.id,
        status: emailFailed && !emailSent ? "error" : "ok",
        detail: emailDetail,
        sentCount: emailSent,
        failCount: emailFailed,
      },
    });
  }

  const when = new Date(event.startsAt).toLocaleString("ro-RO", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
  const push = await sendPushToDevices({
    title: event.title,
    body: when,
    url: "/events",
  });
  await prisma.notificationLog.create({
    data: {
      channel: "push",
      kind: EMAIL_TEMPLATE_KEYS.EVENT_CREATED,
      refId: event.id,
      status: push.skipped ? "skipped" : push.failed && !push.sent ? "error" : "ok",
      detail: push.detail || "",
      sentCount: push.sent,
      failCount: push.failed,
    },
  });

  return {
    email: {
      sent: emailSent,
      failed: emailFailed,
      recipients: recipients.length,
      detail: emailDetail || undefined,
      configured: isMailConfigured(),
    },
    push,
  };
}
