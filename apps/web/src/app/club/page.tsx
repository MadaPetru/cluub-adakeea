"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

type QrPayload = {
  dataUrl: string;
  token: string;
  points: number;
  name: string;
  expiresInMs: number;
};

export default function ClubPage() {
  const [qr, setQr] = useState<QrPayload | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/loyalty/qr");
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Could not load QR");
      return;
    }
    setQr(data);
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 60_000);
    return () => clearInterval(id);
  }, [load]);

  return (
    <div className="page">
      <SiteHeader />
      <main className="section">
        <div className="section__inner" style={{ maxWidth: "28rem", textAlign: "center" }}>
          <p className="eyebrow">Club Adakeea</p>
          <h1 className="display section__title">Codul tău</h1>
          <p className="section__lead" style={{ marginInline: "auto" }}>
            Arată QR-ul la casă după plată. Se reînnoiește automat.
          </p>

          {error ? <p style={{ marginTop: "1.5rem", color: "#b91c1c" }}>{error}</p> : null}

          {qr ? (
            <div className="panel fade-up" style={{ marginTop: "2rem", borderRadius: "var(--radius-lg)", padding: "1.5rem" }}>
              <p style={{ margin: 0, fontWeight: 650 }}>{qr.name}</p>
              <p style={{ margin: "0.35rem 0 0", fontSize: "1.75rem", fontWeight: 700, color: "var(--brand)" }}>
                {qr.points} pct
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qr.dataUrl}
                alt="Club Adakeea QR"
                className="pulse-soft"
                style={{
                  margin: "1.25rem auto 0",
                  borderRadius: "1rem",
                  background: "#fff",
                  padding: "0.75rem",
                  width: "min(100%, 16rem)",
                }}
              />
              <button type="button" className="btn btn-ghost" style={{ width: "100%", marginTop: "1rem" }} onClick={load}>
                Reînnoiește QR
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: "100%", marginTop: "0.5rem" }}
                onClick={() => navigator.clipboard.writeText(qr.token)}
              >
                Copiază token (test admin)
              </button>
            </div>
          ) : (
            <p style={{ marginTop: "2.5rem", color: "var(--ink-soft)" }}>Se încarcă…</p>
          )}

          <p style={{ marginTop: "2rem" }}>
            <Link href="/menu" style={{ fontWeight: 650, color: "var(--brand)" }}>
              Meniul zilei →
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
