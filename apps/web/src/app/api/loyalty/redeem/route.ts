import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { verifyGuestQrPayload } from "@/lib/qr";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";

const schema = z.object({
  rewardId: z.string().min(1),
  qrToken: z.string().min(1),
  staffNote: z.string().optional(),
});

export async function POST(req: Request) {
  const staff = await requireEntitlement(ENTITLEMENTS.LOYALTY_STAFF);
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const verified = await verifyGuestQrPayload(parsed.data.qrToken, (id) =>
    prisma.user.findUnique({ where: { id }, select: { id: true, qrSecret: true } }),
  );
  if (!verified) {
    return NextResponse.json({ error: "Invalid or expired guest QR" }, { status: 400 });
  }

  const reward = await prisma.reward.findUnique({ where: { id: parsed.data.rewardId } });
  if (!reward || !reward.active) {
    return NextResponse.json({ error: "Reward not available" }, { status: 404 });
  }

  const guest = await prisma.user.findUnique({ where: { id: verified.userId } });
  if (!guest) return NextResponse.json({ error: "Guest not found" }, { status: 404 });
  if (guest.points < reward.pointsCost) {
    return NextResponse.json({ error: "Not enough points" }, { status: 400 });
  }

  const result = await prisma.$transaction(async (tx) => {
    const redemption = await tx.redemption.create({
      data: {
        userId: guest.id,
        rewardId: reward.id,
        staffNote: parsed.data.staffNote,
      },
    });
    await tx.pointTransaction.create({
      data: {
        userId: guest.id,
        delta: -reward.pointsCost,
        reason: `Redeem: ${reward.title}`,
        staffUserId: staff.id,
      },
    });
    const updated = await tx.user.update({
      where: { id: guest.id },
      data: { points: { decrement: reward.pointsCost } },
    });
    return { redemption, updated };
  });

  return NextResponse.json({
    reward: { id: reward.id, title: reward.title, pointsCost: reward.pointsCost },
    guest: { id: result.updated.id, name: result.updated.name, points: result.updated.points },
  });
}
