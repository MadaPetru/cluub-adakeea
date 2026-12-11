"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const items = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/menus", label: "Meniuri" },
  { href: "/admin/pos", label: "POS / Puncte" },
  { href: "/admin/users", label: "Utilizatori" },
  { href: "/admin/messages", label: "Mesaje" },
  { href: "/admin/settings", label: "Setări" },
];

export function AdminNav() {
  const pathname = usePathname();

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  }

  return (
    <header className="border-b border-white/10 bg-[var(--brand)] text-[#eef4ea]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
        <Link href="/admin" className="flex items-center gap-3">
          <Image
            src="/brand/adakeea-logo.jpg"
            alt="Adakeea"
            width={40}
            height={40}
            className="h-10 w-10 rounded-full object-cover"
          />
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">Admin</p>
            <p className="display text-xl leading-none">Adakeea Grill</p>
          </div>
        </Link>
        <div className="flex items-center gap-2 text-sm">
          <Link href="/" className="rounded-full px-3 py-1.5 hover:bg-white/10">
            Site
          </Link>
          <button type="button" className="rounded-full px-3 py-1.5 hover:bg-white/10" onClick={logout}>
            Ieși
          </button>
        </div>
      </div>
      <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5 pb-3">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                active ? "bg-[var(--accent)] text-[var(--accent-ink)]" : "hover:bg-white/10"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
