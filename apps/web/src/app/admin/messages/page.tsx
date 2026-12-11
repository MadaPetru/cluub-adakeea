"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Msg = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  readAt: string | null;
};

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"ALL" | "UNREAD" | "READ">("ALL");

  const load = useCallback(async () => {
    const res = await fetch("/api/contact").then((r) => r.json());
    setMessages(res.messages ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return messages.filter((m) => {
      if (status === "UNREAD" && m.readAt) return false;
      if (status === "READ" && !m.readAt) return false;
      if (!q) return true;
      const hay = `${m.name} ${m.email} ${m.message}`.toLowerCase();
      return hay.includes(q);
    });
  }, [messages, query, status]);

  async function markRead(id: string, read: boolean) {
    await fetch("/api/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, read }),
    });
    load();
  }

  return (
    <div>
      <h1 className="display text-4xl">Mesaje contact</h1>
      <p className="mt-2 text-sm text-[#b7c7b6]">Probleme, feedback și idei de îmbunătățire.</p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="block flex-1 text-sm font-semibold">
          Caută
          <input
            className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
            placeholder="Nume, email, text…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label className="block text-sm font-semibold sm:w-44">
          Status
          <select
            className="mt-1 w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2"
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
          >
            <option value="ALL">Toate</option>
            <option value="UNREAD">Necitite</option>
            <option value="READ">Citite</option>
          </select>
        </label>
      </div>

      <ul className="mt-6 space-y-3">
        {filtered.map((m) => (
          <li
            key={m.id}
            className={`rounded-2xl border px-4 py-4 ${
              m.readAt ? "border-white/10 bg-white/5 opacity-75" : "border-[var(--accent)]/40 bg-white/8"
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {m.name} ·{" "}
                  <a className="underline" href={`mailto:${m.email}`}>
                    {m.email}
                  </a>
                </p>
                <p className="text-xs text-[#9aaf99]">{new Date(m.createdAt).toLocaleString("ro-RO")}</p>
              </div>
              <button type="button" className="text-sm text-[var(--accent)]" onClick={() => markRead(m.id, !m.readAt)}>
                {m.readAt ? "Marchează necitit" : "Marchează citit"}
              </button>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-[#d7e2d6]">{m.message}</p>
          </li>
        ))}
        {!filtered.length ? <p className="text-sm text-[#9aaf99]">Niciun mesaj găsit.</p> : null}
      </ul>
    </div>
  );
}
