import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";
import { broadcastEventCreated } from "@/lib/notify/broadcast";
import { postEventToFacebook } from "@/lib/social/facebook";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const admin = searchParams.get("admin") === "1";
  const upcoming = searchParams.get("upcoming") === "1";
  const q = searchParams.get("q")?.trim().toLowerCase() || "";
  const take = Math.min(50, Math.max(1, Number(searchParams.get("take") || 20)));

  if (admin) {
    const staff = await requireEntitlement(ENTITLEMENTS.EVENTS_MANAGE);
    if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let events = await prisma.event.findMany({
      orderBy: { startsAt: "desc" },
      take: 100,
    });
    if (q) {
      events = events.filter((e) =>
        `${e.title} ${e.description} ${e.location}`.toLowerCase().includes(q),
      );
    }
    return NextResponse.json({ events });
  }

  const now = new Date();
  const events = await prisma.event.findMany({
    where: {
      published: true,
      ...(upcoming ? { startsAt: { gte: new Date(now.getTime() - 2 * 60 * 60 * 1000) } } : {}),
    },
    orderBy: { startsAt: "asc" },
    take,
  });
  return NextResponse.json({ events });
}

const postSchema = z.object({
  title: z.string().min(1).max(120),
  description: z.string().max(4000).optional(),
  location: z.string().max(200).optional(),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime().nullable().optional(),
  published: z.boolean().optional(),
  imageUrl: z.string().optional(),
  share: z
    .object({
      facebook: z.boolean().optional(),
      notify: z.boolean().optional(),
    })
    .optional(),
});

export async function POST(req: Request) {
  const admin = await requireEntitlement(ENTITLEMENTS.EVENTS_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = postSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const startsAt = new Date(parsed.data.startsAt);
  const endsAt = parsed.data.endsAt ? new Date(parsed.data.endsAt) : null;
  if (endsAt && endsAt < startsAt) {
    return NextResponse.json({ error: "Data de sfârșit e înainte de început." }, { status: 400 });
  }

  const event = await prisma.event.create({
    data: {
      title: parsed.data.title.trim(),
      description: parsed.data.description?.trim() || "",
      location: parsed.data.location?.trim() || "",
      startsAt,
      endsAt,
      published: parsed.data.published ?? true,
      imageUrl: parsed.data.imageUrl,
    },
  });

  const social: Record<string, unknown> = {};
  if (parsed.data.share?.facebook) {
    social.facebook = await postEventToFacebook(event);
  }

  let notify: unknown = null;
  if (parsed.data.share?.notify !== false) {
    try {
      notify = await broadcastEventCreated(event);
    } catch (err) {
      notify = {
        error: err instanceof Error ? err.message : "Notify failed",
      };
    }
  }

  return NextResponse.json({ event, social, notify });
}

const patchSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(120).optional(),
  description: z.string().max(4000).optional(),
  location: z.string().max(200).optional(),
  startsAt: z.string().datetime().optional(),
  endsAt: z.string().datetime().nullable().optional(),
  published: z.boolean().optional(),
  imageUrl: z.string().nullable().optional(),
});

export async function PATCH(req: Request) {
  const admin = await requireEntitlement(ENTITLEMENTS.EVENTS_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.title != null) data.title = parsed.data.title.trim();
  if (parsed.data.description != null) data.description = parsed.data.description.trim();
  if (parsed.data.location != null) data.location = parsed.data.location.trim();
  if (parsed.data.startsAt != null) data.startsAt = new Date(parsed.data.startsAt);
  if (parsed.data.endsAt !== undefined) {
    data.endsAt = parsed.data.endsAt ? new Date(parsed.data.endsAt) : null;
  }
  if (parsed.data.published != null) data.published = parsed.data.published;
  if (parsed.data.imageUrl !== undefined) data.imageUrl = parsed.data.imageUrl;

  const event = await prisma.event.update({
    where: { id: parsed.data.id },
    data,
  });
  return NextResponse.json({ event });
}

export async function DELETE(req: Request) {
  const admin = await requireEntitlement(ENTITLEMENTS.EVENTS_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  let id = searchParams.get("id");
  if (!id) {
    const body = await req.json().catch(() => null);
    id = body?.id ?? null;
  }
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await prisma.event.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
