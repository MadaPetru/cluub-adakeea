import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";
import { isFacebookConfigured } from "@/lib/social/facebook";

export async function GET() {
  const admin = await requireEntitlement(ENTITLEMENTS.SOCIAL_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const connections = await prisma.socialConnection.findMany({
    select: { provider: true, pageId: true, pageName: true, connectedAt: true },
  });

  return NextResponse.json({
    providers: {
      facebook: {
        configured: isFacebookConfigured(),
        connected: connections.some((c) => c.provider === "facebook"),
        connection: connections.find((c) => c.provider === "facebook") ?? null,
      },
    },
  });
}
