"use client";

import { FeaturesProvider } from "@/components/FeaturesProvider";
import { LocaleProvider } from "@/i18n/LocaleProvider";

export function Providers({
  children,
  initialLoyaltyQr = false,
}: {
  children: React.ReactNode;
  initialLoyaltyQr?: boolean;
}) {
  return (
    <LocaleProvider>
      <FeaturesProvider initialLoyaltyQr={initialLoyaltyQr}>{children}</FeaturesProvider>
    </LocaleProvider>
  );
}
