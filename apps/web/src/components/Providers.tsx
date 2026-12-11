"use client";

import { FeaturesProvider } from "@/components/FeaturesProvider";
import { LocaleProvider } from "@/i18n/LocaleProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LocaleProvider>
      <FeaturesProvider>{children}</FeaturesProvider>
    </LocaleProvider>
  );
}
