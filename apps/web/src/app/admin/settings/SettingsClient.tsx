"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type Settings = {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  mapLat: number;
  mapLng: number;
  mapEmbedUrl: string;
  pointsPerRon: number;
  minBillForPoints: number;
  publicMenuHistoryLimit: number;
  loyaltyQrEnabled: boolean;
};

type FbStatus = {
  configured: boolean;
  connected: boolean;
  connection: { pageName: string; pageId: string } | null;
};

export function SettingsClient() {
  const search = useSearchParams();
  const [form, setForm] = useState<Settings | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [facebook, setFacebook] = useState<FbStatus | null>(null);

  async function loadSocial() {
    const d = await fetch("/api/social/status").then((r) => r.json());
    setFacebook(d.providers?.facebook ?? null);
  }

  useEffect(() => {
    fetch("/api/restaurant")
      .then((r) => r.json())
      .then((d) =>
        setForm({
          ...d.restaurant,
          publicMenuHistoryLimit: d.restaurant?.publicMenuHistoryLimit ?? 1,
          loyaltyQrEnabled: !!d.restaurant?.loyaltyQrEnabled,
        }),
      );
    loadSocial();
  }, []);

  useEffect(() => {
    if (search.get("social") !== "facebook") return;
    if (search.get("ok")) {
      setMessage(`Facebook conectat: ${search.get("page") || "Page"}`);
      loadSocial();
    }
    if (search.get("err")) setError(search.get("err") || "Eroare Facebook");
  }, [search]);

  function set<K extends keyof Settings>(key: K, value: Settings[K]) {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setMessage("");
    setError("");
    const res = await fetch("/api/restaurant", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        mapLat: Number(form.mapLat),
        mapLng: Number(form.mapLng),
        pointsPerRon: Number(form.pointsPerRon),
        minBillForPoints: Number(form.minBillForPoints),
        publicMenuHistoryLimit: Number(form.publicMenuHistoryLimit),
        loyaltyQrEnabled: !!form.loyaltyQrEnabled,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Salvare eșuată");
      return;
    }
    setForm(data.restaurant);
    setMessage("Setările au fost salvate.");
  }

  async function disconnectFacebook() {
    setError("");
    setMessage("");
    const res = await fetch("/api/social/facebook/disconnect", { method: "POST" });
    if (!res.ok) {
      setError("Deconectare Facebook eșuată");
      return;
    }
    setMessage("Facebook deconectat.");
    loadSocial();
  }

  if (!form) return <p className="text-[#b7c7b6]">Se încarcă…</p>;

  return (
    <div>
      <h1 className="display text-4xl">Setări restaurant</h1>
      <p className="mt-2 text-sm text-[#b7c7b6]">
        Contact, program, hartă, social și puncte. Șabloane email:{" "}
        <a href="/admin/email-templates" className="font-semibold text-[var(--accent)] underline">
          Admin → Șabloane email
        </a>
        .
      </p>

      <section className="mt-6 max-w-2xl rounded-2xl border border-white/10 bg-white/5 p-5">
        <h2 className="display text-2xl">Rețele sociale</h2>
        <p className="mt-1 text-sm text-[#b7c7b6]">
          Conectează Page-ul Facebook ca să poți bifa postarea meniului la publicare.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="flex-1 text-sm">
            <p className="font-semibold">Facebook Page</p>
            {facebook?.connected ? (
              <p className="text-[var(--accent)]">Conectat: {facebook.connection?.pageName}</p>
            ) : facebook?.configured === false ? (
              <p className="text-[#9aaf99]">
                Adaugă FACEBOOK_APP_ID și FACEBOOK_APP_SECRET pe Vercel, apoi reconnect.
              </p>
            ) : (
              <p className="text-[#9aaf99]">Neconectat</p>
            )}
          </div>
          {facebook?.connected ? (
            <button
              type="button"
              className="btn btn-ghost border-white/20 text-white"
              onClick={disconnectFacebook}
            >
              Deconectează
            </button>
          ) : (
            <a
              className={`btn btn-accent ${facebook?.configured === false ? "pointer-events-none opacity-50" : ""}`}
              href="/api/social/facebook/connect"
            >
              Conectează Facebook
            </a>
          )}
        </div>
      </section>

      <form onSubmit={save} className="mt-6 grid max-w-2xl gap-4">
        {(
          [
            ["name", "Nume"],
            ["tagline", "Tagline"],
            ["address", "Adresă"],
            ["phone", "Telefon"],
            ["whatsapp", "WhatsApp"],
            ["email", "Email"],
            ["hours", "Program"],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="block text-sm font-semibold">
            {label}
            <input
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              value={form[key]}
              onChange={(e) => set(key, e.target.value)}
            />
          </label>
        ))}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Latitudine
            <input
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              value={form.mapLat}
              onChange={(e) => set("mapLat", Number(e.target.value))}
            />
          </label>
          <label className="block text-sm font-semibold">
            Longitudine
            <input
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              value={form.mapLng}
              onChange={(e) => set("mapLng", Number(e.target.value))}
            />
          </label>
        </div>
        <label className="block text-sm font-semibold">
          Map embed URL (opțional — se regenerează din lat/lng dacă e gol)
          <input
            className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
            value={form.mapEmbedUrl}
            onChange={(e) => set("mapEmbedUrl", e.target.value)}
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Puncte / RON
            <input
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              value={form.pointsPerRon}
              onChange={(e) => set("pointsPerRon", Number(e.target.value))}
            />
          </label>
          <label className="block text-sm font-semibold">
            Min. notă pentru puncte
            <input
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
              value={form.minBillForPoints}
              onChange={(e) => set("minBillForPoints", Number(e.target.value))}
            />
          </label>
        </div>
        <label className="block text-sm font-semibold">
          Câte meniuri din trecut văd clienții pe site
          <input
            type="number"
            min={1}
            max={30}
            className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
            value={form.publicMenuHistoryLimit ?? 1}
            onChange={(e) => set("publicMenuHistoryLimit", Number(e.target.value))}
          />
          <span className="mt-1 block text-xs font-normal text-[#9aaf99]">
            1 = doar meniul curent; 2 = azi + 1 din trecut; maxim 30.
          </span>
        </label>
        <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={!!form.loyaltyQrEnabled}
            onChange={(e) => set("loyaltyQrEnabled", e.target.checked)}
          />
          <span>
            <span className="font-semibold">Card loialitate / QR vizibil pentru clienți</span>
            <span className="mt-1 block text-xs font-normal text-[#9aaf99]">
              Afișează /club, QR pe home și linkurile „Puncte”. Ține dezactivat până e integrat POS-ul.
              Poți forța și din secret: <code>LOYALTY_QR_ENABLED=true|false</code>.
            </span>
          </span>
        </label>
        {form.mapEmbedUrl ? (
          <iframe title="Preview map" src={form.mapEmbedUrl} className="h-56 w-full rounded-2xl border-0" />
        ) : null}
        <button type="submit" className="btn btn-accent w-fit">
          Salvează
        </button>
        {message ? <p className="text-sm text-[var(--accent)]">{message}</p> : null}
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
      </form>
    </div>
  );
}
