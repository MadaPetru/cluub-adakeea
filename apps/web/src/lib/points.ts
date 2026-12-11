import { prisma } from "./db";

export async function getPointsSettings() {
  const settings = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });
  return {
    pointsPerRon: settings?.pointsPerRon ?? 1,
    minBillForPoints: settings?.minBillForPoints ?? 0,
  };
}

export function computePointsForAmount(
  amount: number,
  pointsPerRon: number,
  minBillForPoints: number,
): number {
  if (amount < minBillForPoints) return 0;
  return Math.floor(amount * pointsPerRon);
}
