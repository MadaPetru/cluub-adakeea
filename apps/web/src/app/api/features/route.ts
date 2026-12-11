import { NextResponse } from "next/server";
import { isLoyaltyQrEnabled } from "@/lib/features";

export async function GET() {
  const loyaltyQr = await isLoyaltyQrEnabled();
  return NextResponse.json(
    { loyaltyQr },
    {
      headers: {
        "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
      },
    },
  );
}
