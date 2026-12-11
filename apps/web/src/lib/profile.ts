import { randomBytes } from "crypto";
import { prisma } from "./db";
import type { AppRole } from "@/lib/rbac";

async function uniqueUsername(base: string) {
  const cleaned =
    base
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "")
      .slice(0, 20) || "user";
  let candidate = cleaned;
  let i = 0;
  while (await prisma.user.findUnique({ where: { username: candidate } })) {
    i += 1;
    candidate = `${cleaned}${i}`;
  }
  return candidate;
}

/** Ensure a Prisma User row exists for a Supabase auth user. */
export async function ensureUserProfile(input: {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  username?: string | null;
  role?: AppRole;
  termsAccepted?: boolean;
}) {
  const existing = await prisma.user.findUnique({ where: { id: input.id } });
  if (existing) {
    return existing;
  }

  const username =
    input.username?.toLowerCase() ||
    (await uniqueUsername((input.name || input.email.split("@")[0] || "user").replace(/\s+/g, "")));

  return prisma.user.create({
    data: {
      id: input.id,
      email: input.email.toLowerCase(),
      name: input.name?.trim() || username,
      image: input.image ?? null,
      username,
      role: input.role ?? "USER",
      qrSecret: randomBytes(16).toString("hex"),
      termsAcceptedAt: input.termsAccepted ? new Date() : new Date(),
    },
  });
}
