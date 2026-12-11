import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export function LegalPage({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="page">
      <SiteHeader />
      <main className="section">
        <div className="section__inner" style={{ maxWidth: "42rem" }}>
          <p className="eyebrow">Legal</p>
          <h1 className="display section__title">{title}</h1>
          <article
            className="panel"
            style={{
              marginTop: "2rem",
              borderRadius: "var(--radius-lg)",
              padding: "clamp(1.25rem, 4vw, 2rem)",
              fontSize: "0.95rem",
              lineHeight: 1.7,
              color: "var(--ink-soft)",
            }}
          >
            {children}
          </article>
          <p style={{ marginTop: "1.5rem" }}>
            <Link href="/contact" style={{ fontWeight: 650, color: "var(--brand)" }}>
              Contact →
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
