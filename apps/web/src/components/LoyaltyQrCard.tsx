"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useLocale } from "@/i18n/LocaleProvider";

type QrPayload = {
  dataUrl: string;
  token: string;
  points: number;
  name: string;
  expiresInMs: number;
};

type Props = {
  compact?: boolean;
  showOpenFull?: boolean;
};

export function LoyaltyQrCard({ compact = false, showOpenFull = false }: Props) {
  const { t } = useLocale();
  const [qr, setQr] = useState<QrPayload | null>(null);
  const [error, setError] = useState("");
  const [needsAuth, setNeedsAuth] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await fetch("/api/loyalty/qr");
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      setNeedsAuth(true);
      setQr(null);
      setError("");
      setLoading(false);
      return;
    }
    if (!res.ok) {
      setNeedsAuth(false);
      setError(data.error || t.loyalty.error);
      setLoading(false);
      return;
    }
    setNeedsAuth(false);
    setError("");
    setQr(data);
    setLoading(false);
  }, [t.loyalty.error]);

  useEffect(() => {
    load();
    const id = setInterval(load, 60_000);
    return () => clearInterval(id);
  }, [load]);

  if (loading) {
    return <p style={{ margin: "1.5rem 0 0", color: "var(--ink-soft)", textAlign: "center" }}>{t.loyalty.loading}</p>;
  }

  if (needsAuth) {
    return (
      <div className="panel fade-up" style={{ marginTop: "1.25rem", borderRadius: "var(--radius-lg)", padding: "1.5rem", textAlign: "center" }}>
        <p style={{ margin: 0, color: "var(--ink-soft)", lineHeight: 1.55 }}>{t.loyalty.loginNeeded}</p>
        <Link href="/login?next=/" className="btn btn-accent" style={{ marginTop: "1rem", display: "inline-flex" }}>
          {t.home.qrLogin}
        </Link>
      </div>
    );
  }

  if (error) {
    return <p style={{ marginTop: "1.5rem", color: "#b91c1c", textAlign: "center" }}>{error}</p>;
  }

  if (!qr) return null;

  return (
    <div
      className="panel fade-up"
      style={{
        marginTop: "1.25rem",
        borderRadius: "var(--radius-lg)",
        padding: compact ? "1.15rem" : "1.5rem",
        textAlign: "center",
      }}
    >
      <p style={{ margin: 0, fontWeight: 650 }}>{qr.name}</p>
      <p style={{ margin: "0.35rem 0 0", fontSize: compact ? "1.35rem" : "1.75rem", fontWeight: 700, color: "var(--brand)" }}>
        {qr.points} {t.loyalty.points}
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={qr.dataUrl}
        alt={`${t.nav.loyaltyFull} QR`}
        className="pulse-soft"
        style={{
          margin: "1.1rem auto 0",
          borderRadius: "1rem",
          background: "#fff",
          padding: "0.75rem",
          width: compact ? "min(100%, 13rem)" : "min(100%, 16rem)",
        }}
      />
      {showOpenFull ? (
        <Link href="/club" className="btn btn-ghost" style={{ width: "100%", marginTop: "0.85rem" }}>
          {t.home.qrOpenFull}
        </Link>
      ) : null}
    </div>
  );
}
