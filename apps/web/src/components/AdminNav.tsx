"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ENTITLEMENTS, type Entitlement } from "@/lib/rbac";
import { createClient } from "@/lib/supabase/client";

const items: {
  href: string;
  label: string;
  entitlement?: Entitlement;
  anyOf?: Entitlement[];
}[] = [
  { href: "/admin", label: "Dashboard", entitlement: ENTITLEMENTS.STATS_VIEW },
  { href: "/admin/menus", label: "Meniuri", entitlement: ENTITLEMENTS.MENU_MANAGE },
  { href: "/admin/events", label: "Evenimente", entitlement: ENTITLEMENTS.EVENTS_MANAGE },
  {
    href: "/admin/email-templates",
    label: "Șabloane email",
    anyOf: [ENTITLEMENTS.SETTINGS_MANAGE, ENTITLEMENTS.MENU_MANAGE, ENTITLEMENTS.EVENTS_MANAGE],
  },
  { href: "/admin/pos", label: "POS / Puncte", entitlement: ENTITLEMENTS.POS_OPERATE },
  { href: "/admin/users", label: "Utilizatori", entitlement: ENTITLEMENTS.USERS_MANAGE },
  { href: "/admin/messages", label: "Mesaje", entitlement: ENTITLEMENTS.MESSAGES_MANAGE },
  { href: "/admin/settings", label: "Setări", entitlement: ENTITLEMENTS.SETTINGS_MANAGE },
];

function canSee(item: (typeof items)[number], entitlements: readonly string[]) {
  if (item.anyOf?.length) return item.anyOf.some((e) => entitlements.includes(e));
  return !!item.entitlement && entitlements.includes(item.entitlement);
}

export function AdminNav({ entitlements }: { entitlements: readonly string[] }) {
  const pathname = usePathname();
  const visible = items.filter((item) => canSee(item, entitlements));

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
        {visible.map((item) => {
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
