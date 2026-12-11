"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Features = {
  loyaltyQr: boolean;
  loaded: boolean;
};

const FeaturesContext = createContext<Features>({ loyaltyQr: false, loaded: false });

export function FeaturesProvider({
  children,
  initialLoyaltyQr = false,
}: {
  children: React.ReactNode;
  initialLoyaltyQr?: boolean;
}) {
  const [loyaltyQr, setLoyaltyQr] = useState(initialLoyaltyQr);
  const [loaded, setLoaded] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/features")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setLoyaltyQr(!!d.loyaltyQr);
      })
      .catch(() => {
        if (!cancelled) setLoyaltyQr(initialLoyaltyQr);
      });
    return () => {
      cancelled = true;
    };
  }, [initialLoyaltyQr]);

  return (
    <FeaturesContext.Provider value={{ loyaltyQr, loaded }}>{children}</FeaturesContext.Provider>
  );
}

export function useFeatures() {
  return useContext(FeaturesContext);
}
