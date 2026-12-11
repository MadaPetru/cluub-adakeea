"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <Image
            src="/brand/adakeea-logo.jpg"
            alt="Adakeea Grill"
            width={48}
            height={48}
            className="site-header__logo"
          />
          <div>
            <p className="display" style={{ margin: 0, fontSize: "1.25rem" }}>
              Adakeea Grill
            </p>
            <p style={{ margin: "0.25rem 0 0", fontSize: "0.875rem", color: "#b7c7b6" }}>
              Club Adakeea · loialitate & meniul zilei
            </p>
          </div>
        </div>

        <div className="site-footer__cols">
          <div className="site-footer__col">
            <p className="site-footer__col-title">Explorează</p>
            <Link href="/menu">Meniu</Link>
            <Link href="/club">Club</Link>
            <Link href="/contact">Contact</Link>
          </div>
          <div className="site-footer__col">
            <p className="site-footer__col-title">Legal</p>
            <Link href="/terms">Termeni</Link>
            <Link href="/privacy">Confidențialitate</Link>
            <Link href="/cookies">Cookie-uri</Link>
          </div>
          <div className="site-footer__col">
            <p className="site-footer__col-title">Cont</p>
            <Link href="/login">Autentificare</Link>
            <Link href="/register">Înregistrare</Link>
          </div>
        </div>
      </div>
      <div className="site-footer__copy">
        © {new Date().getFullYear()} Adakeea Grill. Toate drepturile rezervate.
      </div>
    </footer>
  );
}
