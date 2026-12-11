import { ContactForm } from "@/components/ContactForm";
import { SiteHeader } from "@/components/SiteHeader";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const restaurant = await prisma.restaurantSettings.findUnique({ where: { id: 1 } });

  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-8 px-5 pb-16 pt-6 lg:grid-cols-2">
        <section>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--ink-soft)]">
            Ne găsești
          </p>
          <h1 className="display mt-2 text-5xl text-[var(--brand)]">Contact</h1>
          <div className="panel mt-8 space-y-4 rounded-[1.75rem] p-8 text-[var(--ink-soft)]">
            <p>
              <span className="font-semibold text-[var(--ink)]">Adresă</span>
              <br />
              {restaurant?.address}
            </p>
            <p>
              <span className="font-semibold text-[var(--ink)]">Program</span>
              <br />
              {restaurant?.hours}
            </p>
            <p>
              <span className="font-semibold text-[var(--ink)]">Telefon</span>
              <br />
              <a className="underline" href={`tel:${restaurant?.phone}`}>
                {restaurant?.phone}
              </a>
            </p>
            <p>
              <span className="font-semibold text-[var(--ink)]">WhatsApp</span>
              <br />
              <a
                className="underline"
                href={`https://wa.me/${restaurant?.whatsapp?.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
              >
                Scrie-ne pe WhatsApp
              </a>
            </p>
            <p>
              <span className="font-semibold text-[var(--ink)]">Email</span>
              <br />
              <a className="underline" href={`mailto:${restaurant?.email}`}>
                {restaurant?.email}
              </a>
            </p>
          </div>
          <div className="mt-6">
            <ContactForm />
          </div>
        </section>
        <section className="space-y-4">
          <div className="panel overflow-hidden rounded-[1.75rem]">
            <iframe
              title="Adakeea Grill map"
              src={restaurant?.mapEmbedUrl || "about:blank"}
              className="h-[320px] w-full border-0 lg:h-[420px]"
              loading="lazy"
            />
          </div>
          {restaurant?.mapLat && restaurant?.mapLng ? (
            <a
              className="btn btn-ghost w-full text-sm"
              href={`https://www.openstreetmap.org/?mlat=${restaurant.mapLat}&mlon=${restaurant.mapLng}#map=17/${restaurant.mapLat}/${restaurant.mapLng}`}
              target="_blank"
              rel="noreferrer"
            >
              Deschide pe OpenStreetMap
            </a>
          ) : null}
        </section>
      </main>
    </div>
  );
}
