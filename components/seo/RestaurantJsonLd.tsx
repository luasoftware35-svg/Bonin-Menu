import {
  buildMenuSeoCopy,
  canonicalUrl,
  parseOpeningHours,
  parseTenantAddress,
} from "@/lib/seo/menu-seo";
import type { MenuData } from "@/lib/types";

export function RestaurantJsonLd({ menu }: { menu: MenuData }) {
  const { tenant } = menu;
  const { description } = buildMenuSeoCopy(menu);
  const address = parseTenantAddress(tenant.address);
  const openingHours = parseOpeningHours(tenant.hours);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["Restaurant", "Bakery", "CafeOrCoffeeShop"],
    name: `${tenant.name} Bakery & Eatery`,
    alternateName: tenant.name,
    description,
    url: canonicalUrl("/"),
    image: canonicalUrl("/opengraph-image"),
    ...(tenant.mapsUrl ? { hasMap: tenant.mapsUrl } : {}),
    ...(address
      ? {
          address: {
            "@type": "PostalAddress",
            ...address,
          },
        }
      : {}),
    ...(openingHours ? { openingHours } : {}),
    ...(tenant.instagram ? { sameAs: [tenant.instagram] } : {}),
    servesCuisine: ["Turkish", "Bakery", "Cafe"],
    priceRange: "₺₺",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
