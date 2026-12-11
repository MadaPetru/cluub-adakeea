import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";

export async function GET() {
  const settings = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
  return NextResponse.json({ restaurant: settings });
}

const patchSchema = z.object({
  name: z.string().min(1).optional(),
  tagline: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  hours: z.string().optional(),
  mapLat: z.number().optional(),
  mapLng: z.number().optional(),
  mapEmbedUrl: z.string().optional(),
  pointsPerRon: z.number().positive().optional(),
  minBillForPoints: z.number().nonnegative().optional(),
  publicMenuHistoryLimit: z.number().int().min(1).max(30).optional(),
  loyaltyQrEnabled: z.boolean().optional(),
});

export async function PATCH(req: Request) {
  const admin = await requireEntitlement(ENTITLEMENTS.SETTINGS_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const data = { ...parsed.data };
  if (data.mapLat != null && data.mapLng != null && !data.mapEmbedUrl) {
    const { mapLat, mapLng } = data;
    data.mapEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${mapLng - 0.02}%2C${mapLat - 0.01}%2C${mapLng + 0.02}%2C${mapLat + 0.01}&layer=mapnik&marker=${mapLat}%2C${mapLng}`;
  }

  const restaurant = await prisma.restaurantSettings.upsert({
    where: { id: 1 },
    create: { id: 1, ...data },
    update: data,
  });

  return NextResponse.json({ restaurant });
}
