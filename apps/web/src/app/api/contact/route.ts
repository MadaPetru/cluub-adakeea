import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";

const postSchema = z.object({
  name: z.string().min(1).max(80),
  email: z.string().email(),
  message: z.string().min(5).max(4000),
});

export async function POST(req: Request) {
  const parsed = postSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Mesaj invalid" }, { status: 400 });
  }

  const message = await prisma.contactMessage.create({ data: parsed.data });
  return NextResponse.json({ ok: true, id: message.id });
}

export async function GET() {
  const admin = await requireEntitlement(ENTITLEMENTS.MESSAGES_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ messages });
}

export async function PATCH(req: Request) {
  const admin = await requireEntitlement(ENTITLEMENTS.MESSAGES_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = z.object({ id: z.string(), read: z.boolean() }).safeParse(await req.json());
  if (!body.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });

  const message = await prisma.contactMessage.update({
    where: { id: body.data.id },
    data: { readAt: body.data.read ? new Date() : null },
  });
  return NextResponse.json({ message });
}
