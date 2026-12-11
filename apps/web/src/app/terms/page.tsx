import { LegalPage } from "@/components/LegalPage";

export default function TermsPage() {
  return (
    <LegalPage title="Termeni și condiții">
      <p>
        Acești termeni reglementează folosirea site-ului și a programului de loialitate{" "}
        <strong>Club Adakeea</strong> operat de <strong>Adakeea Grill</strong>.
      </p>
      <h2 className="display text-xl text-[var(--ink)]">1. Conturi</h2>
      <p>
        Te poți înregistra cu username și parolă sau prin Google. Ești responsabil pentru
        confidențialitatea contului. Conturile cu rol Admin sunt gestionate de restaurante.
      </p>
      <h2 className="display text-xl text-[var(--ink)]">2. Club Adakeea</h2>
      <p>
        Punctele se acordă conform regulilor publicate (ex. puncte pe RON cheltuit) și pot fi
        modificate. Recompensele se validează la locație. Punctele nu au valoare monetară
        transferabilă.
      </p>
      <h2 className="display text-xl text-[var(--ink)]">3. Conținut</h2>
      <p>
        Meniul zilei, prețurile și programul pot fi actualizate fără notificare prealabilă.
        Imaginile și textele de pe site aparțin Adakeea Grill.
      </p>
      <h2 className="display text-xl text-[var(--ink)]">4. Contact</h2>
      <p>
        Pentru sesizări sau sugestii folosește pagina Contact. Putem actualiza acești termeni;
        versiunea curentă este afișată pe această pagină.
      </p>
      <p className="text-xs">Ultima actualizare: {new Date().toLocaleDateString("ro-RO")}</p>
    </LegalPage>
  );
}
