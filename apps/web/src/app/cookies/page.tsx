import { LegalPage } from "@/components/LegalPage";

export default function CookiesPage() {
  return (
    <LegalPage title="Politica de cookie-uri">
      <p>
        Folosim cookie-uri pentru a face site-ul să funcționeze corect și, dacă accepți, pentru
        îmbunătățirea experienței.
      </p>
      <h2 className="display text-xl text-[var(--ink)]">Necesare</h2>
      <p>
        Cookie-uri de sesiune / autentificare (Supabase Auth) — obligatorii pentru login, Club și
        Admin. Fără ele, zonele protejate nu funcționează.
      </p>
      <h2 className="display text-xl text-[var(--ink)]">Preferințe</h2>
      <p>
        Salvăm local (localStorage) alegerea ta din bannerul de cookie-uri (`adakeea_cookie_consent`).
      </p>
      <h2 className="display text-xl text-[var(--ink)]">Opționale</h2>
      <p>
        Cookie-uri analitice pot fi adăugate ulterior; vor rula doar dacă alegi „Accept toate”.
      </p>
      <p className="text-xs">Ultima actualizare: {new Date().toLocaleDateString("ro-RO")}</p>
    </LegalPage>
  );
}
