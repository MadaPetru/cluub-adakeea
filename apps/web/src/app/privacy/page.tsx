import { LegalPage } from "@/components/LegalPage";

export default function PrivacyPage() {
  return (
    <LegalPage title="Politica de confidențialitate">
      <p>
        Respectăm datele tale personale în conformitate cu legislația aplicabilă (inclusiv GDPR,
        unde e cazul).
      </p>
      <h2 className="display text-xl text-[var(--ink)]">Ce colectăm</h2>
      <ul className="list-disc space-y-1 pl-5">
        <li>Date de cont: username, email, nume, parolă hash-uită (sau date din Google).</li>
        <li>Date de loialitate: puncte, tranzacții, recompense folosite.</li>
        <li>Mesaje trimise prin formularul de contact.</li>
        <li>Date tehnice necesare sesiunii (cookie-uri de autentificare).</li>
      </ul>
      <h2 className="display text-xl text-[var(--ink)]">De ce</h2>
      <p>
        Pentru a opera Club Adakeea, a publica meniul, a răspunde la mesaje și a securiza
        accesul prin entitlements legate de roluri.
      </p>
      <h2 className="display text-xl text-[var(--ink)]">Păstrare & drepturi</h2>
      <p>
        Poți solicita acces, rectificare sau ștergere contactându-ne. Nu vindem datele tale
        către terți pentru marketing.
      </p>
      <p className="text-xs">Ultima actualizare: {new Date().toLocaleDateString("ro-RO")}</p>
    </LegalPage>
  );
}
