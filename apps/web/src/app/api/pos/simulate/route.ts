import { NextResponse } from "next/server";
import { z } from "zod";
import { getPosProvider } from "@/lib/pos";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";

const schema = z.object({
  amount: z.number().positive(),
  paymentMethod: z.enum(["cash", "card", "other"]).optional(),
  label: z.string().optional(),
});

/** Local/dev only: create a fake closed POS ticket. */
export async function POST(req: Request) {
  const staff = await requireEntitlement(ENTITLEMENTS.POS_OPERATE);
  if (!staff) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const provider = getPosProvider();
  if (!provider.info.isMock || !provider.simulateSale) {
    return NextResponse.json(
      { error: "Simulate is only available on mock POS provider" },
      { status: 400 },
    );
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const sale = await provider.simulateSale({
    amount: parsed.data.amount,
    paymentMethod: parsed.data.paymentMethod,
    label: parsed.data.label,
  });

  return NextResponse.json({ sale });
}
