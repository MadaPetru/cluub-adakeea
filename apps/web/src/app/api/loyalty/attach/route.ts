import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getPosProvider } from "@/lib/pos";
import { computePointsForAmount, getPointsSettings } from "@/lib/points";
import { verifyGuestQrPayload } from "@/lib/qr";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";
import { entitlementsForRole } from "@/lib/rbac/resolve";

const schema = z.object({
  posExternalId: z.string().min(1),
  qrToken: z.string().min(1),
});

export async function POST(req: Request) {
  const staff = await requireEntitlement(ENTITLEMENTS.LOYALTY_STAFF);
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const existing = await prisma.pointTransaction.findUnique({
    where: { posExternalId: parsed.data.posExternalId },
  });
  if (existing) {
    return NextResponse.json({ error: "This sale was already attached" }, { status: 409 });
  }

  const verified = await verifyGuestQrPayload(parsed.data.qrToken, (id) =>
    prisma.user.findUnique({ where: { id }, select: { id: true, qrSecret: true } }),
  );
  if (!verified) {
    return NextResponse.json({ error: "Invalid or expired guest QR" }, { status: 400 });
  }

  const guest = await prisma.user.findUnique({ where: { id: verified.userId } });
  const guestEntitlements = guest ? await entitlementsForRole(guest.role) : [];
  const isGuestCard =
    guestEntitlements.includes(ENTITLEMENTS.LOYALTY_CARD) &&
    !guestEntitlements.includes(ENTITLEMENTS.LOYALTY_STAFF);
  if (!guest || !isGuestCard) {
    return NextResponse.json({ error: "Clientul nu a fost găsit" }, { status: 404 });
  }

  const provider = getPosProvider();
  const sale = await provider.getSaleByExternalId(parsed.data.posExternalId);
  if (!sale) {
    return NextResponse.json({ error: "Sale not found on POS" }, { status: 404 });
  }

  const { pointsPerRon, minBillForPoints } = await getPointsSettings();
  const points = computePointsForAmount(sale.amount, pointsPerRon, minBillForPoints);

  const result = await prisma.$transaction(async (tx) => {
    const txn = await tx.pointTransaction.create({
      data: {
        userId: guest.id,
        delta: points,
        reason: "Visit points",
        posExternalId: sale.externalId,
        saleAmount: sale.amount,
        saleCurrency: sale.currency,
        saleLabel: sale.label,
        paymentMethod: sale.paymentMethod,
        staffUserId: staff.id,
      },
    });
    const updated = await tx.user.update({
      where: { id: guest.id },
      data: { points: { increment: points } },
    });
    return { txn, updated };
  });

  return NextResponse.json({
    pointsAwarded: points,
    guest: {
      id: result.updated.id,
      name: result.updated.name,
      points: result.updated.points,
    },
    sale: {
      externalId: sale.externalId,
      amount: sale.amount,
      currency: sale.currency,
      label: sale.label,
      paymentMethod: sale.paymentMethod,
    },
  });
}
