import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { getVapidPublicKey } from "@/lib/notify/push";

export async function GET() {
  return NextResponse.json({
    vapidPublicKey: getVapidPublicKey() || null,
  });
}

const bodySchema = z.discriminatedUnion("platform", [
  z.object({
    platform: z.literal("web"),
    endpoint: z.string().url(),
    keys: z.object({
      p256dh: z.string().min(1),
      auth: z.string().min(1),
    }),
  }),
  z.object({
    platform: z.enum(["fcm", "expo"]),
    token: z.string().min(8).max(4096),
  }),
]);

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (parsed.data.platform === "web") {
    const device = await prisma.pushDevice.upsert({
      where: { endpoint: parsed.data.endpoint },
      create: {
        userId: user.id,
        platform: "web",
        endpoint: parsed.data.endpoint,
        p256dh: parsed.data.keys.p256dh,
        auth: parsed.data.keys.auth,
        userAgent: req.headers.get("user-agent") || undefined,
      },
      update: {
        userId: user.id,
        p256dh: parsed.data.keys.p256dh,
        auth: parsed.data.keys.auth,
        userAgent: req.headers.get("user-agent") || undefined,
      },
    });
    return NextResponse.json({ ok: true, deviceId: device.id });
  }

  const device = await prisma.pushDevice.upsert({
    where: { token: parsed.data.token },
    create: {
      userId: user.id,
      platform: parsed.data.platform,
      token: parsed.data.token,
      userAgent: req.headers.get("user-agent") || undefined,
    },
    update: {
      userId: user.id,
      platform: parsed.data.platform,
      userAgent: req.headers.get("user-agent") || undefined,
    },
  });

  return NextResponse.json({ ok: true, deviceId: device.id });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  if (body.endpoint) {
    await prisma.pushDevice.deleteMany({ where: { userId: user.id, endpoint: body.endpoint } });
  } else if (body.token) {
    await prisma.pushDevice.deleteMany({ where: { userId: user.id, token: body.token } });
  } else {
    await prisma.pushDevice.deleteMany({ where: { userId: user.id } });
  }
  return NextResponse.json({ ok: true });
}
