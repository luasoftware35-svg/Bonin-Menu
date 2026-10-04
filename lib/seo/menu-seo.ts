import type { MenuData } from "@/lib/types";
import { getSiteUrl } from "@/lib/site";

export function buildMenuSeoCopy(menu: MenuData) {
  const { tenant } = menu;
  const categoryNames = menu.categories.map((c) => c.name).join(", ");

  const title = `${tenant.name} Bakery & Eatery · Dijital Menü | Denizli Pamukkale`;

  const description = [
    `Denizli Pamukkale Kınıklı'da ${tenant.name} Bakery & Eatery dijital menüsü.`,
    categoryNames ? `Menü: ${categoryNames}.` : null,
    tenant.address?.replace(/\n/g, ", "),
    tenant.hours ? `Çalışma: ${tenant.hours}.` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const keywords = [
    tenant.name,
    "Bonin",
    "bonin.tr",
    "Denizli cafe",
    "Denizli pastane",
    "Pamukkale restaurant",
    "Kınıklı yemek",
    "Ravilon Üniversite",
    "dijital menü",
    "bakery eatery",
    ...menu.categories.map((c) => c.name),
  ];

  return { title, description, keywords };
}

export function canonicalUrl(path: string) {
  const base = getSiteUrl();
  if (path === "/" || path === "") return `${base}/`;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Schema.org için adres satırlarından basit parse */
export function parseTenantAddress(address: string | null | undefined) {
  if (!address) return null;
  const lines = address
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const last = lines[lines.length - 1] ?? "";
  const postalMatch = last.match(/(\d{5})\s*(.+)/);
  return {
    streetAddress: lines.slice(1, -1).join(", ") || lines[0],
    addressLocality: postalMatch?.[2]?.split("/").pop()?.trim() ?? "Pamukkale",
    addressRegion: "Denizli",
    postalCode: postalMatch?.[1] ?? "20160",
    addressCountry: "TR",
  };
}

export function parseOpeningHours(hours: string | null | undefined) {
  if (!hours) return undefined;
  // "Her gün 08:00 – 01:00"
  const m = hours.match(/(\d{2}:\d{2})\s*[–-]\s*(\d{2}:\d{2})/);
  if (!m) return hours;
  return `Mo-Su ${m[1]}-${m[2]}`;
}
