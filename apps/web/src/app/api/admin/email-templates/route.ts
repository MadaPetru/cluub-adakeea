import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireAnyEntitlement } from "@/lib/rbac/access";
import { isMailConfigured } from "@/lib/notify/mailer";
import { buildEmailPreviewSamples } from "@/lib/notify/preview-samples";
import { EMAIL_TEMPLATE_KEYS, EMAIL_TEMPLATE_META, type EmailTemplateKey } from "@/lib/notify/template-keys";
import { ensureEmailTemplates, listEmailTemplates } from "@/lib/notify/templates";
import { getVapidPublicKey } from "@/lib/notify/push";

const EMAIL_TEMPLATE_ACCESS = [
  ENTITLEMENTS.SETTINGS_MANAGE,
  ENTITLEMENTS.MENU_MANAGE,
  ENTITLEMENTS.EVENTS_MANAGE,
] as const;

export async function GET() {
  const admin = await requireAnyEntitlement([...EMAIL_TEMPLATE_ACCESS]);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [templates, preview] = await Promise.all([
    listEmailTemplates(),
    buildEmailPreviewSamples(),
  ]);
  return NextResponse.json({
    templates,
    meta: EMAIL_TEMPLATE_META,
    preview,
    mail: {
      configured: isMailConfigured(),
      from: process.env.EMAIL_FROM || process.env.RESEND_FROM || null,
      replyTo: process.env.EMAIL_REPLY_TO || process.env.REPLY_TO || "mada.petru@digitalexplorer.ro",
      smtp: process.env.RESEND_USE_SMTP === "true",
    },
    push: {
      vapidPublicKey: getVapidPublicKey() || null,
      configured: Boolean(getVapidPublicKey() && process.env.VAPID_PRIVATE_KEY),
    },
  });
}

const patchSchema = z.object({
  id: z.enum([EMAIL_TEMPLATE_KEYS.MENU_CREATED, EMAIL_TEMPLATE_KEYS.EVENT_CREATED]),
  subject: z.string().min(1).max(200),
  htmlBody: z.string().min(1).max(50000),
  name: z.string().min(1).max(120).optional(),
});

export async function PATCH(req: Request) {
  const admin = await requireAnyEntitlement([...EMAIL_TEMPLATE_ACCESS]);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await ensureEmailTemplates();
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const id = parsed.data.id as EmailTemplateKey;
  const template = await prisma.emailTemplate.update({
    where: { id },
    data: {
      subject: parsed.data.subject.trim(),
      htmlBody: parsed.data.htmlBody,
      name: parsed.data.name?.trim() || EMAIL_TEMPLATE_META[id].name,
    },
  });

  return NextResponse.json({ template });
}
