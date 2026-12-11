"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const links = [
  { href: "/menu", label: "Meniu" },
  { href: "/contact", label: "Contact" },
];

type Me = {
  username: string;
  name: string;
  role: string;
} | null;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<Me>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setUser(d.user ?? null);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  const isAdmin = user?.role === "ADMIN";

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  return (
    <header className="relative z-40 mx-auto w-full max-w-6xl px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        <Link href="/" className="group flex items-center gap-3" onClick={() => setOpen(false)}>
          <Image
            src="/brand/adakeea-logo.jpg"
            alt="Adakeea Grill"
            width={52}
            height={52}
            className="h-12 w-12 rounded-full border border-[var(--accent)]/50 object-cover shadow-md transition group-hover:scale-[1.03]"
            priority
          />
          <span className="display text-xl font-semibold leading-tight text-[var(--brand)] sm:text-2xl">
            Adakeea
            <span className="mt-0.5 block text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[var(--accent-ink)]/80 sm:text-xs">
              Grill
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 text-sm font-semibold text-[var(--ink-soft)] md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full px-3 py-2 hover:text-[var(--brand)]">
              {l.label}
            </Link>
          ))}
          {isAdmin ? (
            <Link href="/admin" className="rounded-full px-3 py-2 hover:text-[var(--brand)]">
              Admin
            </Link>
          ) : null}
          <Link href="/club" className="btn btn-accent ml-2 px-4 py-2 text-sm">
            Club
          </Link>
          {loaded && user ? (
            <button type="button" className="btn btn-ghost ml-1 px-3 py-2 text-sm" onClick={logout}>
              Ieși
            </button>
          ) : loaded ? (
            <Link href="/login" className="btn btn-ghost ml-1 px-3 py-2 text-sm">
              Intră
            </Link>
          ) : null}
        </nav>

        <button
          type="button"
          className="btn btn-ghost px-3 py-2 text-sm md:hidden"
          aria-expanded={open}
          aria-label="Meniu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Închide" : "Meniu"}
        </button>
      </div>

      {open ? (
        <div className="panel absolute left-5 right-5 top-full mt-2 space-y-1 rounded-2xl p-3 shadow-xl md:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="block rounded-xl px-3 py-3 font-semibold hover:bg-white/60"
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          {isAdmin ? (
            <Link
              href="/admin"
              className="block rounded-xl px-3 py-3 font-semibold hover:bg-white/60"
              onClick={() => setOpen(false)}
            >
              Admin
            </Link>
          ) : null}
          <Link href="/club" className="btn btn-accent mt-2 w-full text-sm" onClick={() => setOpen(false)}>
            Club Adakeea
          </Link>
          {user ? (
            <button
              type="button"
              className="btn btn-ghost mt-1 w-full text-sm"
              onClick={() => {
                setOpen(false);
                logout();
              }}
            >
              Ieși ({user.username || user.name})
            </button>
          ) : (
            <Link href="/login" className="btn btn-ghost mt-1 w-full text-sm" onClick={() => setOpen(false)}>
              Intră / Înregistrează-te
            </Link>
          )}
        </div>
      ) : null}
    </header>
  );
}
