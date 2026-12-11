"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Stats = {
  usersTotal: number;
  usersNew: number;
  admins: number;
  pointsIssued: number;
  redemptions: number;
  menusPublished: number;
  unreadMessages: number;
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((d) => setStats(d.stats ?? null));
  }, []);

  const cards = [
    { label: "Utilizatori", value: stats?.usersTotal, href: "/admin/users" },
    { label: "Noi (7 zile)", value: stats?.usersNew, href: "/admin/users" },
    { label: "Admini", value: stats?.admins, href: "/admin/users" },
    { label: "Puncte acordate", value: stats?.pointsIssued, href: "/admin/pos" },
    { label: "Recompense folosite", value: stats?.redemptions, href: "/admin/pos" },
    { label: "Meniuri publicate", value: stats?.menusPublished, href: "/admin/menus" },
    { label: "Mesaje necitite", value: stats?.unreadMessages, href: "/admin/messages" },
  ];

  return (
    <div>
      <h1 className="display text-4xl">Dashboard</h1>
      <p className="mt-2 text-sm text-[#b7c7b6]">Statistici relevante pentru Adakeea Grill.</p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded-2xl border border-white/10 bg-white/5 p-5 transition hover:border-[var(--accent)]/40 hover:bg-white/8"
          >
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9aaf99]">{c.label}</p>
            <p className="mt-3 text-3xl font-bold text-[var(--accent)]">
              {stats ? c.value : "…"}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
