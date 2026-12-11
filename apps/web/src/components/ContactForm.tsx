"use client";

import { useState } from "react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatus("idle");
    setError("");
    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, message }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setStatus("err");
      setError(data.error || "Trimitere eșuată");
      return;
    }
    setStatus("ok");
    setName("");
    setEmail("");
    setMessage("");
  }

  return (
    <form onSubmit={onSubmit} className="panel space-y-4 rounded-[1.75rem] p-6 sm:p-8">
      <h2 className="display text-2xl text-[var(--brand)]">Scrie-ne</h2>
      <p className="text-sm text-[var(--ink-soft)]">
        Probleme, idei de îmbunătățire sau feedback — mesajul ajunge la echipă.
      </p>
      <label className="block text-sm font-semibold">
        Nume
        <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label className="block text-sm font-semibold">
        Email
        <input
          className="input mt-1"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </label>
      <label className="block text-sm font-semibold">
        Mesaj
        <textarea
          className="input mt-1 min-h-32"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          minLength={5}
        />
      </label>
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? "…" : "Trimite"}
      </button>
      {status === "ok" ? (
        <p className="text-sm text-[var(--brand)]">Mulțumim! Am primit mesajul.</p>
      ) : null}
      {status === "err" ? <p className="text-sm text-red-700">{error}</p> : null}
    </form>
  );
}
