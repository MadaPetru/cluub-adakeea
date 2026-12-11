import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { menuDetailInclude } from "@/lib/menu-include";
import { titleWithMenuDate } from "@/lib/menu-title";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";
import { broadcastMenuCreated } from "@/lib/notify/broadcast";
import { postMenuToFacebook } from "@/lib/social/facebook";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const history = searchParams.get("history") === "1";
  const publicView = searchParams.get("public") === "1";
  const id = searchParams.get("id");
  const q = searchParams.get("q")?.trim().toLowerCase() || "";

  if (id) {
    const menu = await prisma.dailyMenu.findUnique({
      where: { id },
      include: menuDetailInclude,
    });
    return NextResponse.json({ menu });
  }

  if (history) {
    const admin = await requireEntitlement(ENTITLEMENTS.MENU_MANAGE);
    if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let menus = await prisma.dailyMenu.findMany({
      where: { published: true },
      orderBy: [{ menuDate: "desc" }, { createdAt: "desc" }],
      include: menuDetailInclude,
      take: 60,
    });
    if (q) {
      menus = menus.filter((m) => {
        const courseHay = m.courses
          .flatMap((c) => [c.title, ...c.items.map((i) => i.name)])
          .join(" ");
        const hay = `${m.title} ${m.body} ${courseHay} ${m.items.map((i) => i.name).join(" ")}`.toLowerCase();
        return hay.includes(q);
      });
    }
    return NextResponse.json({ menus });
  }

  if (publicView) {
    const settings = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
    const take = Math.min(30, Math.max(1, settings?.publicMenuHistoryLimit ?? 1));
    const menus = await prisma.dailyMenu.findMany({
      where: { published: true },
      orderBy: [{ menuDate: "desc" }, { createdAt: "desc" }],
      include: menuDetailInclude,
      take,
    });
    return NextResponse.json({ menus, limit: take });
  }

  const menu = await prisma.dailyMenu.findFirst({
    where: { published: true },
    orderBy: [{ menuDate: "desc" }, { createdAt: "desc" }],
    include: menuDetailInclude,
  });

  return NextResponse.json({ menu });
}

const itemSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().nonnegative().nullable().optional(),
  sortOrder: z.number().int().optional(),
});

const courseSchema = z.object({
  title: z.string().min(1),
  sortOrder: z.number().int().optional(),
  items: z.array(itemSchema).min(1),
});

const postSchema = z.object({
  title: z.string().min(1),
  body: z.string().optional(),
  imageUrl: z.string().optional(),
  menuDate: z.string().datetime().optional(),
  menuPrice: z.number().nonnegative().nullable().optional(),
  courses: z.array(courseSchema).optional(),
  items: z.array(itemSchema).optional(),
  share: z
    .object({
      facebook: z.boolean().optional(),
      notify: z.boolean().optional(),
    })
    .optional(),
});

export async function POST(req: Request) {
  const admin = await requireEntitlement(ENTITLEMENTS.MENU_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = postSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const coursesInput =
    parsed.data.courses && parsed.data.courses.length
      ? parsed.data.courses
      : parsed.data.items?.length
        ? [{ title: "Meniu", sortOrder: 0, items: parsed.data.items }]
        : [];

  if (!coursesInput.length) {
    return NextResponse.json({ error: "Adaugă cel puțin un fel cu produse." }, { status: 400 });
  }

  const menuDate = parsed.data.menuDate ? new Date(parsed.data.menuDate) : new Date();
  const title = titleWithMenuDate(parsed.data.title, menuDate);

  const menu = await prisma.$transaction(async (tx) => {
    const created = await tx.dailyMenu.create({
      data: {
        title,
        body: parsed.data.body ?? "",
        imageUrl: parsed.data.imageUrl,
        menuPrice: parsed.data.menuPrice ?? null,
        menuDate,
        published: true,
      },
    });

    for (const [courseIndex, course] of coursesInput.entries()) {
      await tx.menuCourse.create({
        data: {
          dailyMenuId: created.id,
          title: course.title.trim(),
          sortOrder: course.sortOrder ?? courseIndex,
          items: {
            create: course.items.map((item, itemIndex) => ({
              dailyMenuId: created.id,
              name: item.name,
              description: item.description || null,
              price: item.price ?? null,
              sortOrder: item.sortOrder ?? itemIndex,
            })),
          },
        },
      });
    }

    return tx.dailyMenu.findUniqueOrThrow({
      where: { id: created.id },
      include: menuDetailInclude,
    });
  });

  const social: Record<string, unknown> = {};
  if (parsed.data.share?.facebook) {
    social.facebook = await postMenuToFacebook(menu);
  }

  let notify: unknown = null;
  if (parsed.data.share?.notify !== false) {
    try {
      notify = await broadcastMenuCreated(menu);
    } catch (err) {
      notify = {
        error: err instanceof Error ? err.message : "Notify failed",
      };
    }
  }

  return NextResponse.json({ menu, social, notify });
}

export async function DELETE(req: Request) {
  const admin = await requireEntitlement(ENTITLEMENTS.MENU_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  let id = searchParams.get("id");
  if (!id) {
    const body = await req.json().catch(() => null);
    id = body?.id ?? null;
  }
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const existing = await prisma.dailyMenu.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.dailyMenu.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
