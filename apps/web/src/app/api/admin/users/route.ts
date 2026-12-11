import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { ENTITLEMENTS, entitlementsForRole } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";

export async function GET() {
  const admin = await requireEntitlement(ENTITLEMENTS.USERS_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      username: true,
      email: true,
      name: true,
      role: true,
      points: true,
      createdAt: true,
      image: true,
    },
  });

  const users = rows.map((u) => ({
    ...u,
    entitlements: entitlementsForRole(u.role),
  }));

  return NextResponse.json({ users });
}

const patchSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["USER", "ADMIN"]),
});

export async function PATCH(req: Request) {
  const admin = await requireEntitlement(ENTITLEMENTS.USERS_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const target = await prisma.user.findUnique({ where: { id: parsed.data.userId } });
  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

  const targetHadPanel = entitlementsForRole(target.role).includes(ENTITLEMENTS.ADMIN_PANEL);
  const nextHasPanel = entitlementsForRole(parsed.data.role).includes(ENTITLEMENTS.ADMIN_PANEL);

  if (targetHadPanel && !nextHasPanel) {
    const admins = await prisma.user.findMany({ select: { role: true } });
    const panelHolders = admins.filter((u) =>
      entitlementsForRole(u.role).includes(ENTITLEMENTS.ADMIN_PANEL),
    ).length;
    if (panelHolders <= 1) {
      return NextResponse.json(
        { error: "Nu poți retrograda ultimul utilizator cu acces admin." },
        { status: 400 },
      );
    }
  }

  const updated = await prisma.user.update({
    where: { id: target.id },
    data: { role: parsed.data.role },
    select: {
      id: true,
      username: true,
      email: true,
      name: true,
      role: true,
      points: true,
      createdAt: true,
    },
  });

  return NextResponse.json({
    user: { ...updated, entitlements: entitlementsForRole(updated.role) },
  });
}
