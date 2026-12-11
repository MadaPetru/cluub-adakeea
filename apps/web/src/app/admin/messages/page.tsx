"use client";

import { useCallback, useEffect, useState } from "react";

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

  const load = useCallback(async () => {
    const res = await fetch("/api/contact").then((r) => r.json());
    setMessages(res.messages ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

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
      <ul className="mt-6 space-y-3">
        {messages.map((m) => (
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
              <button
                type="button"
                className="text-sm text-[var(--accent)]"
                onClick={() => markRead(m.id, !m.readAt)}
              >
                {m.readAt ? "Marchează necitit" : "Marchează citit"}
              </button>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-[#d7e2d6]">{m.message}</p>
          </li>
        ))}
        {!messages.length ? <p className="text-sm text-[#9aaf99]">Niciun mesaj încă.</p> : null}
      </ul>
    </div>
  );
}
