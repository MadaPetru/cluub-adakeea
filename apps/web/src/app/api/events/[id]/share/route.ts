import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";
import { postEventToFacebook } from "@/lib/social/facebook";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const admin = await requireEntitlement(ENTITLEMENTS.EVENTS_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await ctx.params;
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const facebook = await postEventToFacebook(event);
  return NextResponse.json({ facebook });
}
