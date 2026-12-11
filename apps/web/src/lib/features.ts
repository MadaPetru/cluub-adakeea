import { prisma } from "@/lib/db";

/**
 * Loyalty QR / rewards card visibility.
 * Priority: env LOYALTY_QR_ENABLED=true|false overrides DB; otherwise RestaurantSettings.loyaltyQrEnabled.
 * Default: disabled (POS not integrated yet).
 */
export async function isLoyaltyQrEnabled(): Promise<boolean> {
  const env = process.env.LOYALTY_QR_ENABLED?.trim().toLowerCase();
  if (env === "false" || env === "0" || env === "off") return false;
  if (env === "true" || env === "1" || env === "on") return true;

  try {
    const settings = await prisma.restaurantSettings.findUnique({
      where: { id: 1 },
      select: { loyaltyQrEnabled: true },
    });
    return settings?.loyaltyQrEnabled ?? false;
  } catch {
    return false;
  }
}
