import { stringifyJsonLd } from "@/lib/seo";

export function JsonLd({ data }: { data: unknown | unknown[] }) {
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: stringifyJsonLd(data) }} />
  );
}
