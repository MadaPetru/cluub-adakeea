import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { disconnectFacebook } from "@/lib/social/facebook";

export async function POST() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await disconnectFacebook();
  return NextResponse.json({ ok: true });
}
