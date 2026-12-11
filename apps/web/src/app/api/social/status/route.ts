import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { isFacebookConfigured } from "@/lib/social/facebook";

export async function GET() {
  const admin = await requireAdmin();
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
