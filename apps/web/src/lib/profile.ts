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

/**
 * Ensure a Prisma User row exists for a Supabase auth user.
 * If the same email already exists under another id (e.g. old password account
 * vs new Google login), migrate data onto the current auth id and keep role/points.
 */
export async function ensureUserProfile(input: {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
  username?: string | null;
  role?: AppRole;
  termsAccepted?: boolean;
}) {
  const email = input.email.toLowerCase();
  const byId = await prisma.user.findUnique({ where: { id: input.id } });
  if (byId) {
    if (byId.email !== email) {
      const clash = await prisma.user.findFirst({
        where: { email, NOT: { id: input.id } },
        select: { id: true },
      });
      if (!clash) {
        return prisma.user.update({
          where: { id: input.id },
          data: {
            email,
            name: input.name?.trim() || byId.name,
            image: input.image ?? byId.image,
          },
        });
      }
    }
    return byId;
  }

  const byEmail = await prisma.user.findUnique({ where: { email } });
  if (byEmail && byEmail.id !== input.id) {
    return prisma.$transaction(async (tx) => {
      await tx.pointTransaction.updateMany({
        where: { userId: byEmail.id },
        data: { userId: input.id },
      });
      await tx.redemption.updateMany({
        where: { userId: byEmail.id },
        data: { userId: input.id },
      });
      await tx.pushDevice.updateMany({
        where: { userId: byEmail.id },
        data: { userId: input.id },
      });
      await tx.user.delete({ where: { id: byEmail.id } });
      return tx.user.create({
        data: {
          id: input.id,
          email,
          name: input.name?.trim() || byEmail.name,
          image: input.image ?? byEmail.image,
          username: byEmail.username,
          role: byEmail.role,
          points: byEmail.points,
          qrSecret: byEmail.qrSecret || randomBytes(16).toString("hex"),
          emailOptIn: byEmail.emailOptIn,
          pushOptIn: byEmail.pushOptIn,
          termsAcceptedAt: byEmail.termsAcceptedAt ?? new Date(),
        },
      });
    });
  }

  const username =
    input.username?.toLowerCase() ||
    (await uniqueUsername((input.name || email.split("@")[0] || "user").replace(/\s+/g, "")));

  return prisma.user.create({
    data: {
      id: input.id,
      email,
      name: input.name?.trim() || username,
      image: input.image ?? null,
      username,
      role: input.role ?? "USER",
      qrSecret: randomBytes(16).toString("hex"),
      termsAcceptedAt: input.termsAccepted ? new Date() : new Date(),
    },
  });
}
