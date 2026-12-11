"use client";

import { useEffect, useState } from "react";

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
};

export default function AdminSettingsPage() {
  const [form, setForm] = useState<Settings | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/restaurant")
      .then((r) => r.json())
      .then((d) => setForm(d.restaurant));
  }, []);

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

  if (!form) return <p className="text-[#b7c7b6]">Se încarcă…</p>;

  return (
    <div>
      <h1 className="display text-4xl">Setări restaurant</h1>
      <p className="mt-2 text-sm text-[#b7c7b6]">Contact, program, hartă și puncte loialitate.</p>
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
