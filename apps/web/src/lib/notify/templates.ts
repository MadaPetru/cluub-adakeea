import { prisma } from "@/lib/db";
import {
  DEFAULT_EMAIL_TEMPLATES,
  EMAIL_TEMPLATE_KEYS,
  type EmailTemplateKey,
} from "@/lib/notify/template-keys";

export async function ensureEmailTemplates() {
  for (const key of Object.values(EMAIL_TEMPLATE_KEYS)) {
    const defaults = DEFAULT_EMAIL_TEMPLATES[key];
    await prisma.emailTemplate.upsert({
      where: { id: key },
      create: {
        id: key,
        name: defaults.name,
        subject: defaults.subject,
        htmlBody: defaults.htmlBody,
      },
      update: {},
    });
  }
}

export async function getEmailTemplate(key: EmailTemplateKey) {
  await ensureEmailTemplates();
  return prisma.emailTemplate.findUniqueOrThrow({ where: { id: key } });
}

export async function listEmailTemplates() {
  await ensureEmailTemplates();
  return prisma.emailTemplate.findMany({ orderBy: { id: "asc" } });
}
