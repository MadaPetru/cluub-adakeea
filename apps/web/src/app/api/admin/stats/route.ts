import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";

export async function GET() {
  const admin = await requireEntitlement(ENTITLEMENTS.STATS_VIEW);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const [
    usersTotal,
    usersNew,
    admins,
    pointsAgg,
    redemptions,
    menus,
    unreadMessages,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.user.count({ where: { role: "ADMIN" } }),
    prisma.pointTransaction.aggregate({
      _sum: { delta: true },
      where: { delta: { gt: 0 } },
    }),
    prisma.redemption.count(),
    prisma.dailyMenu.count({ where: { published: true } }),
    prisma.contactMessage.count({ where: { readAt: null } }),
  ]);

  return NextResponse.json({
    stats: {
      usersTotal,
      usersNew,
      admins,
      pointsIssued: pointsAgg._sum.delta ?? 0,
      redemptions,
      menusPublished: menus,
      unreadMessages,
    },
  });
}
