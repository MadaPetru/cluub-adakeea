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
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-16 pt-6">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--ink-soft)]">Legal</p>
        <h1 className="display mt-2 text-4xl text-[var(--brand)] sm:text-5xl">{title}</h1>
        <article className="panel prose-legal mt-8 space-y-4 rounded-[1.75rem] p-6 text-sm leading-7 text-[var(--ink-soft)] sm:p-8">
          {children}
        </article>
        <p className="mt-6 text-sm">
          <Link href="/contact" className="font-semibold text-[var(--brand)]">
            Contact →
          </Link>
        </p>
      </main>
    </div>
  );
}
