import { NextResponse } from "next/server";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";
import { disconnectFacebook } from "@/lib/social/facebook";

export async function POST() {
  const admin = await requireEntitlement(ENTITLEMENTS.SOCIAL_MANAGE);
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await disconnectFacebook();
  return NextResponse.json({ ok: true });
}
