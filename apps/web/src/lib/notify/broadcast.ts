import { prisma } from "@/lib/db";
import {
  applyPlaceholders,
  eventTemplateVars,
  formatEventText,
  formatMenuText,
  menuTemplateVars,
} from "@/lib/notify/format-blocks";
import { isMailConfigured, sendEmail } from "@/lib/notify/mailer";
import { sendPushToDevices } from "@/lib/notify/push";
import { getEmailTemplate } from "@/lib/notify/templates";
import { EMAIL_TEMPLATE_KEYS } from "@/lib/notify/template-keys";
import { SITE_NAME } from "@/lib/site";

const BATCH = 20;

type MenuPayload = Parameters<typeof menuTemplateVars>[0];
type EventPayload = Parameters<typeof eventTemplateVars>[0];

async function chunked<T>(items: T[], size: number, fn: (item: T) => Promise<void>) {
  for (let i = 0; i < items.length; i += size) {
    const slice = items.slice(i, i + size);
    await Promise.all(slice.map((item) => fn(item)));
  }
}

export async function broadcastMenuCreated(menu: MenuPayload & { id?: string }) {
  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
  const restaurantName = restaurant?.name || SITE_NAME;
  const template = await getEmailTemplate(EMAIL_TEMPLATE_KEYS.MENU_CREATED);
  const users = await prisma.user.findMany({
    where: { emailOptIn: true, email: { not: "" } },
    select: { id: true, email: true, name: true },
  });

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
  } else {
    await chunked(users, BATCH, async (user) => {
      const vars = menuTemplateVars(menu, {
        restaurantName,
        guestName: user.name || null,
      });
      const subject = applyPlaceholders(template.subject, vars);
      const html = applyPlaceholders(template.htmlBody, vars);
      const text = `${subject}\n\n${formatMenuText(menu)}\n\n${vars.menu_url}`;
      const result = await sendEmail({ to: user.email, subject, html, text });
      if (result.ok) emailSent += 1;
      else {
        emailFailed += 1;
        if (!emailDetail && "detail" in result) emailDetail = result.detail || "";
      }
    });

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
      recipients: users.length,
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
  } else {
    await chunked(users, BATCH, async (user) => {
      const vars = eventTemplateVars(event, {
        restaurantName,
        fallbackLocation: restaurant?.address,
        guestName: user.name || null,
      });
      const subject = applyPlaceholders(template.subject, vars);
      const html = applyPlaceholders(template.htmlBody, vars);
      const text = `${subject}\n\n${formatEventText(event, restaurant?.address)}\n\n${vars.event_url}`;
      const result = await sendEmail({ to: user.email, subject, html, text });
      if (result.ok) emailSent += 1;
      else {
        emailFailed += 1;
        if (!emailDetail && "detail" in result) emailDetail = result.detail || "";
      }
    });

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
      recipients: users.length,
      detail: emailDetail || undefined,
      configured: isMailConfigured(),
    },
    push,
  };
}
