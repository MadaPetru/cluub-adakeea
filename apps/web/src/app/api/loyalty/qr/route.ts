import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/db";
import { isLoyaltyQrEnabled } from "@/lib/features";
import { issueGuestQrPayload, QR_TTL_MS } from "@/lib/qr";
import { ENTITLEMENTS } from "@/lib/rbac";
import { requireEntitlement } from "@/lib/rbac/access";

export async function GET() {
  if (!(await isLoyaltyQrEnabled())) {
    return NextResponse.json({ error: "Loyalty QR is disabled" }, { status: 404 });
  }

  const session = await requireEntitlement(ENTITLEMENTS.LOYALTY_CARD);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const token = issueGuestQrPayload(user.id, user.qrSecret);
  const dataUrl = await QRCode.toDataURL(token, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 320,
    color: { dark: "#143528", light: "#ffffff" },
  });

  return NextResponse.json({
    token,
    dataUrl,
    expiresInMs: QR_TTL_MS,
    points: user.points,
    name: user.name,
  });
}
