"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/i18n/LocaleProvider";
import { createClient } from "@/lib/supabase/client";

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const { t } = useLocale();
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
      setError(t.auth.invalidCredentials);
      return;
    }

    const { error: signError } = await supabase.auth.signInWithPassword({
      email: lookup.email,
      password,
    });
    setLoading(false);
    if (signError) {
      setError(t.auth.invalidCredentials);
      return;
    }

    const me = await fetch("/api/auth/me").then((r) => r.json());
    const canAdmin = Array.isArray(me.user?.entitlements) && me.user.entitlements.includes("admin.panel");
    if (canAdmin) {
      router.push(next.startsWith("/admin") ? next : "/admin");
    } else {
      router.push(next);
    }
    router.refresh();
  }

  async function google() {
    const supabase = createClient();
    // Must match the current host + an allowlisted URL in Supabase Auth → Redirect URLs.
    // If Supabase "Site URL" is still http://localhost:3000, prod OAuth will bounce there.
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });
  }

  return (
    <div className="fade-up space-y-4">
      <form onSubmit={onSubmit} className="panel space-y-4 rounded-[1.5rem] p-6">
        <label className="block text-sm font-semibold">
          {t.auth.username}
          <input
            className="input mt-1"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm font-semibold">
          {t.auth.password}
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
          {loading ? "…" : t.auth.submitLogin}
        </button>
      </form>

      {googleEnabled ? (
        <button type="button" className="btn btn-ghost w-full" onClick={google}>
          {t.auth.continueGoogle}
        </button>
      ) : (
        <p className="text-center text-xs text-[var(--ink-soft)]">{t.auth.googleHint}</p>
      )}

      <p className="text-center text-sm text-[var(--ink-soft)]">
        {t.auth.noAccount}{" "}
        <Link href="/register" className="font-semibold text-[var(--brand)]">
          {t.auth.registerLink}
        </Link>
      </p>
    </div>
  );
}
