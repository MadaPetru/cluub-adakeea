import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });

  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pb-16 pt-2">
        <section className="fade-up relative min-h-[70vh] overflow-hidden rounded-[2rem] bg-[var(--brand)] text-[#f3f7ef] shadow-[0_30px_80px_rgba(20,53,40,0.28)] sm:min-h-[72vh]">
          <div
            className="hero-glow pointer-events-none absolute inset-0 opacity-50"
            style={{
              background:
                "radial-gradient(circle at 18% 20%, rgba(162,217,76,0.35), transparent 42%), radial-gradient(circle at 85% 75%, rgba(245,124,0,0.18), transparent 40%), radial-gradient(circle at 50% 100%, rgba(255,255,255,0.06), transparent 35%)",
            }}
          />
          <div className="relative flex h-full min-h-[70vh] flex-col items-center justify-center px-6 py-16 text-center sm:min-h-[72vh] sm:px-12">
            <Image
              src="/brand/adakeea-logo.jpg"
              alt="Adakeea Grill"
              width={140}
              height={140}
              className="fade-up h-28 w-28 rounded-full border-2 border-[var(--accent)] object-cover shadow-2xl sm:h-36 sm:w-36"
              priority
            />
            <h1 className="display fade-up mt-6 text-5xl leading-none sm:text-7xl" style={{ animationDelay: "80ms" }}>
              Adakeea Grill
            </h1>
            <p
              className="fade-up mt-4 max-w-md text-base text-[#d7e2d6] sm:text-lg"
              style={{ animationDelay: "140ms" }}
            >
              {restaurant?.tagline ?? "Club Adakeea"} — grill autentic, meniul zilei și puncte când treci pe
              la noi.
            </p>
            <div className="fade-up mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: "200ms" }}>
              <Link href="/menu" className="btn btn-accent">
                Meniul zilei
              </Link>
              <Link href="/club" className="btn btn-ghost border-white/25 text-white">
                Club Adakeea
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
