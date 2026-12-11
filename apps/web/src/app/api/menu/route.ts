import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";
import { postMenuToFacebook } from "@/lib/social/facebook";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const history = searchParams.get("history") === "1";
  const id = searchParams.get("id");

  if (id) {
    const menu = await prisma.dailyMenu.findUnique({
      where: { id },
      include: { items: { orderBy: { sortOrder: "asc" } } },
    });
    return NextResponse.json({ menu });
  }

  if (history) {
    const menus = await prisma.dailyMenu.findMany({
      where: { published: true },
      orderBy: [{ menuDate: "desc" }, { createdAt: "desc" }],
      include: { items: { orderBy: { sortOrder: "asc" } } },
      take: 60,
    });
    return NextResponse.json({ menus });
  }

  const menu = await prisma.dailyMenu.findFirst({
    where: { published: true },
    orderBy: [{ menuDate: "desc" }, { createdAt: "desc" }],
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });

  return NextResponse.json({ menu });
}

const itemSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().nonnegative(),
  sortOrder: z.number().int().optional(),
});

const postSchema = z.object({
  title: z.string().min(1),
  body: z.string().optional(),
  imageUrl: z.string().optional(),
  menuDate: z.string().datetime().optional(),
  items: z.array(itemSchema).min(1),
  share: z
    .object({
      facebook: z.boolean().optional(),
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

  const menuDate = parsed.data.menuDate ? new Date(parsed.data.menuDate) : new Date();

  const menu = await prisma.dailyMenu.create({
    data: {
      title: parsed.data.title,
      body: parsed.data.body ?? "",
      imageUrl: parsed.data.imageUrl,
      menuDate,
      published: true,
      items: {
        create: parsed.data.items.map((item, index) => ({
          name: item.name,
          description: item.description || null,
          price: item.price,
          sortOrder: item.sortOrder ?? index,
        })),
      },
    },
    include: { items: { orderBy: { sortOrder: "asc" } } },
  });

  const social: Record<string, unknown> = {};
  if (parsed.data.share?.facebook) {
    social.facebook = await postMenuToFacebook(menu);
  }

  return NextResponse.json({ menu, social });
}
