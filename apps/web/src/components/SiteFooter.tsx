"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-auto border-t border-[var(--line)] bg-[var(--brand)] text-[#e8f0e4]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-10 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-3">
          <Image
            src="/brand/adakeea-logo.jpg"
            alt="Adakeea Grill"
            width={48}
            height={48}
            className="h-12 w-12 rounded-full border border-[var(--accent)]/40 object-cover"
          />
          <div>
            <p className="display text-xl">Adakeea Grill</p>
            <p className="text-sm text-[#b7c7b6]">Club Adakeea · loialitate & meniul zilei</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Explorează</p>
            <Link href="/menu" className="block hover:text-white">
              Meniu
            </Link>
            <Link href="/club" className="block hover:text-white">
              Club
            </Link>
            <Link href="/contact" className="block hover:text-white">
              Contact
            </Link>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Legal</p>
            <Link href="/terms" className="block hover:text-white">
              Termeni
            </Link>
            <Link href="/privacy" className="block hover:text-white">
              Confidențialitate
            </Link>
            <Link href="/cookies" className="block hover:text-white">
              Cookie-uri
            </Link>
          </div>
          <div className="col-span-2 space-y-2 sm:col-span-1">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Cont</p>
            <Link href="/login" className="block hover:text-white">
              Autentificare
            </Link>
            <Link href="/register" className="block hover:text-white">
              Înregistrare
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-4 text-center text-xs text-[#9aaf99]">
        © {new Date().getFullYear()} Adakeea Grill. Toate drepturile rezervate.
      </div>
    </footer>
  );
}
