import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });

  return (
    <div className="page">
      <SiteHeader />
      <main>
        <section className="hero fade-up" aria-label="Adakeea Grill">
          <div className="hero__glow" />
          <div className="hero__content">
            <Image
              src="/brand/adakeea-logo.jpg"
              alt="Adakeea Grill"
              width={160}
              height={160}
              className="hero__logo fade-up"
              priority
            />
            <h1 className="display hero__title fade-up" style={{ animationDelay: "80ms" }}>
              Adakeea Grill
            </h1>
            <p className="hero__lead fade-up" style={{ animationDelay: "140ms" }}>
              {restaurant?.tagline ?? "Club Adakeea"} — grill autentic, meniul zilei și puncte când treci pe
              la noi.
            </p>
            <div className="hero__actions fade-up" style={{ animationDelay: "200ms" }}>
              <Link href="/menu" className="btn btn-accent">
                Meniul zilei
              </Link>
              <Link href="/club" className="btn btn-ghost">
                Club Adakeea
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
