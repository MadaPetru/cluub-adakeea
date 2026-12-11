"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useFeatures } from "@/components/FeaturesProvider";
import { useLocale } from "@/i18n/LocaleProvider";

export function SiteFooter() {
  const pathname = usePathname();
  const { t } = useLocale();
  const { loyaltyQr } = useFeatures();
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
            <p style={{ margin: "0.25rem 0 0", fontSize: "0.875rem", color: "#b7c7b6" }}>{t.footer.tagline}</p>
            <div style={{ marginTop: "0.85rem" }}>
              <LanguageSwitcher />
            </div>
          </div>
        </div>

        <div className="site-footer__cols">
          <div className="site-footer__col">
            <p className="site-footer__col-title">{t.footer.explore}</p>
            <Link href="/menu">{t.nav.menu}</Link>
            <Link href="/events">{t.nav.events}</Link>
            {loyaltyQr ? <Link href="/club">{t.nav.loyalty}</Link> : null}
            <Link href="/contact">{t.nav.contact}</Link>
          </div>
          <div className="site-footer__col">
            <p className="site-footer__col-title">{t.footer.legal}</p>
            <Link href="/terms">{t.footer.terms}</Link>
            <Link href="/privacy">{t.footer.privacy}</Link>
            <Link href="/cookies">{t.footer.cookies}</Link>
          </div>
          <div className="site-footer__col">
            <p className="site-footer__col-title">{t.footer.account}</p>
            <Link href="/login">{t.footer.login}</Link>
            <Link href="/register">{t.footer.register}</Link>
          </div>
        </div>
      </div>
      <div className="site-footer__copy">
        © {new Date().getFullYear()} Adakeea Grill. {t.footer.rights}
      </div>
    </footer>
  );
}
