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
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" className="site-header__brand" onClick={() => setOpen(false)}>
          <Image
            src="/brand/adakeea-logo.jpg"
            alt="Adakeea Grill"
            width={44}
            height={44}
            className="site-header__logo"
            priority
          />
          <span className="site-header__name">
            Adakeea
            <span className="site-header__tag">Grill</span>
          </span>
        </Link>

        <nav className="site-header__nav" aria-label="Principal">
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
          {isAdmin ? <Link href="/admin">Admin</Link> : null}
          <Link href="/club" className="btn btn-accent" style={{ padding: "0.55rem 1rem", fontSize: "0.875rem" }}>
            Club
          </Link>
          {loaded && user ? (
            <button type="button" className="btn btn-ghost" style={{ padding: "0.55rem 1rem", fontSize: "0.875rem" }} onClick={logout}>
              Ieși
            </button>
          ) : loaded ? (
            <Link href="/login" className="btn btn-ghost" style={{ padding: "0.55rem 1rem", fontSize: "0.875rem" }}>
              Intră
            </Link>
          ) : null}
        </nav>

        <button
          type="button"
          className="btn btn-ghost site-header__toggle"
          style={{ padding: "0.55rem 0.9rem", fontSize: "0.875rem" }}
          aria-expanded={open}
          aria-label="Deschide meniul"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Închide" : "Meniu"}
        </button>
      </div>

      {open ? (
        <div className="panel site-header__drawer">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          {isAdmin ? (
            <Link href="/admin" onClick={() => setOpen(false)}>
              Admin
            </Link>
          ) : null}
          <Link href="/club" className="btn btn-accent" style={{ textAlign: "center", marginTop: "0.35rem" }} onClick={() => setOpen(false)}>
            Club Adakeea
          </Link>
          {user ? (
            <button type="button" className="btn btn-ghost" style={{ width: "100%", marginTop: "0.25rem" }} onClick={logout}>
              Ieși ({user.username || user.name})
            </button>
          ) : (
            <Link href="/login" className="btn btn-ghost" style={{ textAlign: "center", marginTop: "0.25rem" }} onClick={() => setOpen(false)}>
              Intră / Înregistrează-te
            </Link>
          )}
        </div>
      ) : null}
    </header>
  );
}
