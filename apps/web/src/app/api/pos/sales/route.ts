import { NextResponse } from "next/server";
import { getPosProvider } from "@/lib/pos";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";
import { prisma } from "@/lib/db";

export async function GET() {
  const staff = await requireEntitlement(ENTITLEMENTS.POS_OPERATE);
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const provider = getPosProvider();
  const sales = await provider.listRecentSales({ sinceMinutes: 60, limit: 30 });

  const attached = await prisma.pointTransaction.findMany({
    where: {
      posExternalId: { in: sales.map((s) => s.externalId) },
    },
    select: { posExternalId: true },
  });
  const attachedSet = new Set(attached.map((a) => a.posExternalId));

  return NextResponse.json({
    provider: provider.info,
    sales: sales.map((s) => ({
      externalId: s.externalId,
      amount: s.amount,
      currency: s.currency,
      paymentMethod: s.paymentMethod,
      closedAt: s.closedAt.toISOString(),
      label: s.label ?? null,
      attached: attachedSet.has(s.externalId),
    })),
  });
}
