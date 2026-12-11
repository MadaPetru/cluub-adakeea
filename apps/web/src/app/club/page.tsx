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
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-lg flex-1 px-5 pb-16 pt-6 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--ink-soft)]">
          Club Adakeea
        </p>
        <h1 className="display mt-2 text-4xl text-[var(--brand)]">Codul tău</h1>
        <p className="mt-2 text-sm text-[var(--ink-soft)]">
          Arată QR-ul la casă după plată. Se reînnoiește automat.
        </p>

        {error ? <p className="mt-6 text-red-700">{error}</p> : null}

        {qr ? (
          <div className="panel fade-up mx-auto mt-8 max-w-sm rounded-[1.75rem] p-6">
            <p className="font-semibold">{qr.name}</p>
            <p className="mt-1 text-3xl font-bold text-[var(--brand)]">{qr.points} pct</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qr.dataUrl}
              alt="Club Adakeea QR"
              className="pulse-soft mx-auto mt-5 rounded-2xl bg-white p-3"
            />
            <button type="button" className="btn btn-ghost mt-4 w-full text-sm" onClick={load}>
              Reînnoiește QR
            </button>
            <button
              type="button"
              className="btn btn-primary mt-2 w-full text-sm"
              onClick={() => navigator.clipboard.writeText(qr.token)}
            >
              Copiază token (test admin)
            </button>
          </div>
        ) : (
          <p className="mt-10 text-[var(--ink-soft)]">Se încarcă…</p>
        )}

        <div className="mt-8 flex justify-center gap-3 text-sm">
          <Link href="/menu" className="font-semibold text-[var(--brand)]">
            Meniul zilei
          </Link>
        </div>
      </main>
    </div>
  );
}
