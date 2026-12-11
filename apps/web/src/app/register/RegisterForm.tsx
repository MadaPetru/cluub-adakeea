"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function RegisterForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        username,
        email,
        password,
        termsAccepted: terms,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoading(false);
      setError(data.error || "Înregistrare eșuată");
      return;
    }

    const supabase = createClient();
    const { error: signError } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase().trim(),
      password,
    });
    setLoading(false);
    if (signError) {
      router.push("/login");
      return;
    }
    router.push("/club");
    router.refresh();
  }

  async function google() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/club`,
      },
    });
  }

  return (
    <div className="fade-up space-y-4">
      <form onSubmit={onSubmit} className="panel space-y-4 rounded-[1.5rem] p-6">
        <label className="block text-sm font-semibold">
          Nume
          <input className="input mt-1" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label className="block text-sm font-semibold">
          Username
          <input
            className="input mt-1"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            pattern="[a-zA-Z0-9_]{3,32}"
            title="3–32 caractere: litere, cifre, _"
            required
          />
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
          Parolă
          <input
            className="input mt-1"
            type="password"
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <label className="flex items-start gap-3 text-sm text-[var(--ink-soft)]">
          <input
            type="checkbox"
            className="mt-1"
            checked={terms}
            onChange={(e) => setTerms(e.target.checked)}
            required
          />
          <span>
            Accept{" "}
            <Link href="/terms" className="font-semibold text-[var(--brand)] underline">
              Termenii și condițiile
            </Link>{" "}
            și{" "}
            <Link href="/privacy" className="font-semibold text-[var(--brand)] underline">
              Politica de confidențialitate
            </Link>
            .
          </span>
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button className="btn btn-primary w-full" disabled={loading || !terms} type="submit">
          {loading ? "…" : "Creează cont"}
        </button>
      </form>

      {googleEnabled ? (
        <button type="button" className="btn btn-ghost w-full" onClick={google}>
          Continuă cu Google
        </button>
      ) : null}

      <p className="text-center text-sm text-[var(--ink-soft)]">
        Ai deja cont?{" "}
        <Link href="/login" className="font-semibold text-[var(--brand)]">
          Autentifică-te
        </Link>
      </p>
    </div>
  );
}
