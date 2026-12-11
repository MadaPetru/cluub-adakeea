"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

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
    const res = await signIn("credentials", {
      username: username.toLowerCase().trim(),
      password,
      redirect: false,
    });
    setLoading(false);
    if (res?.error) {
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
        <button
          type="button"
          className="btn btn-ghost w-full"
          onClick={() => signIn("google", { callbackUrl: next })}
        >
          Continuă cu Google
        </button>
      ) : (
        <p className="text-center text-xs text-[var(--ink-soft)]">
          Google OAuth se activează când setezi AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET.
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
