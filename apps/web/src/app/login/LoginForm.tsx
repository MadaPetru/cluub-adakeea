"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/club";
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const lookup = await fetch("/api/auth/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: username.toLowerCase().trim() }),
    }).then((r) => r.json());

    if (!lookup.email) {
      setLoading(false);
      setError("Username sau parolă incorrectă.");
      return;
    }

    const { error: signError } = await supabase.auth.signInWithPassword({
      email: lookup.email,
      password,
    });
    setLoading(false);
    if (signError) {
      setError("Username sau parolă incorrectă.");
      return;
    }

    const me = await fetch("/api/auth/me").then((r) => r.json());
    if (me.user?.role === "ADMIN") {
      router.push(next.startsWith("/admin") ? next : "/admin");
    } else {
      router.push(next);
    }
    router.refresh();
  }

  async function google() {
    const supabase = createClient();
    const origin = window.location.origin;
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
  }

  return (
    <div className="fade-up space-y-4">
      <form onSubmit={onSubmit} className="panel space-y-4 rounded-[1.5rem] p-6">
        <label className="block text-sm font-semibold">
          Username
          <input
            className="input mt-1"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-semibold">
          Parolă
          <input
            className="input mt-1"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <button className="btn btn-primary w-full" disabled={loading} type="submit">
          {loading ? "…" : "Intră în cont"}
        </button>
      </form>

      {googleEnabled ? (
        <button type="button" className="btn btn-ghost w-full" onClick={google}>
          Continuă cu Google
        </button>
      ) : (
        <p className="text-center text-xs text-[var(--ink-soft)]">
          Activează Google în Supabase Dashboard → Authentication → Providers.
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn btn-ghost text-xs"
          onClick={() => {
            setUsername("alex");
            setPassword("adakeea123");
          }}
        >
          Demo user
        </button>
        <button
          type="button"
          className="btn btn-ghost text-xs"
          onClick={() => {
            setUsername("admin");
            setPassword("adakeea123");
          }}
        >
          Demo admin
        </button>
      </div>

      <p className="text-center text-sm text-[var(--ink-soft)]">
        Nu ai cont?{" "}
        <Link href="/register" className="font-semibold text-[var(--brand)]">
          Înregistrează-te
        </Link>
      </p>
    </div>
  );
}
