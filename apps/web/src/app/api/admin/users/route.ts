import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";
import { entitlementsForRole } from "@/lib/rbac/resolve";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(req: Request) {
  const admin = await requireEntitlement(ENTITLEMENTS.USERS_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const q = new URL(req.url).searchParams.get("q")?.trim().toLowerCase() || "";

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

  const withEntitlements = await Promise.all(
    rows.map(async (u) => ({
      ...u,
      entitlements: await entitlementsForRole(u.role),
    })),
  );

  const users = q
    ? withEntitlements.filter((u) => {
        const hay = `${u.name} ${u.username || ""} ${u.email} ${u.role}`.toLowerCase();
        return hay.includes(q);
      })
    : withEntitlements;

  return NextResponse.json({ users });
}

const patchSchema = z
  .object({
    userId: z.string().min(1),
    role: z.enum(["USER", "ADMIN"]).optional(),
    email: z.string().email().optional(),
  })
  .refine((data) => data.role != null || data.email != null, {
    message: "Provide role and/or email",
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

  const data: { role?: "USER" | "ADMIN"; email?: string } = {};

  if (parsed.data.role != null && parsed.data.role !== target.role) {
    const targetHadPanel = (await entitlementsForRole(target.role)).includes(ENTITLEMENTS.ADMIN_PANEL);
    const nextHasPanel = (await entitlementsForRole(parsed.data.role)).includes(ENTITLEMENTS.ADMIN_PANEL);

    if (targetHadPanel && !nextHasPanel) {
      const admins = await prisma.user.findMany({ select: { role: true } });
      let panelHolders = 0;
      for (const u of admins) {
        if ((await entitlementsForRole(u.role)).includes(ENTITLEMENTS.ADMIN_PANEL)) panelHolders += 1;
      }
      if (panelHolders <= 1) {
        return NextResponse.json(
          { error: "Nu poți retrograda ultimul utilizator cu acces admin." },
          { status: 400 },
        );
      }
    }
    data.role = parsed.data.role;
  }

  if (parsed.data.email != null) {
    const email = parsed.data.email.trim().toLowerCase();
    if (email !== target.email.toLowerCase()) {
      const taken = await prisma.user.findFirst({
        where: { email, NOT: { id: target.id } },
        select: { id: true },
      });
      if (taken) {
        return NextResponse.json({ error: "Email-ul e deja folosit de alt utilizator." }, { status: 409 });
      }

      try {
        const supabase = createAdminClient();
        const { error: authError } = await supabase.auth.admin.updateUserById(target.id, { email });
        if (authError) {
          return NextResponse.json(
            { error: `Supabase Auth: ${authError.message}` },
            { status: 400 },
          );
        }
      } catch (err) {
        return NextResponse.json(
          {
            error:
              err instanceof Error
                ? err.message
                : "Nu pot actualiza emailul în Supabase (lipsește SERVICE_ROLE_KEY?).",
          },
          { status: 500 },
        );
      }

      data.email = email;
    }
  }

  if (!Object.keys(data).length) {
    return NextResponse.json({
      user: { ...target, entitlements: await entitlementsForRole(target.role) },
    });
  }

  const updated = await prisma.user.update({
    where: { id: target.id },
    data,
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
    user: { ...updated, entitlements: await entitlementsForRole(updated.role) },
  });
}
