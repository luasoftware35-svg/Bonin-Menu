import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { MenuView } from "@/components/menu/MenuView";
import { RestaurantJsonLd } from "@/components/seo/RestaurantJsonLd";
import { getMenuBySlug } from "@/lib/menu";
import { QR_ENTRY_COOKIE } from "@/lib/qr/menu-scan-cookie";
import { christmasUi } from "@/lib/season/christmas-ui";
import {
  isHolidaySeasonActive,
  isSnowfallActive,
  shouldShowHolidayWelcome,
} from "@/lib/season/holiday";
import {
  buildMenuSeoCopy,
  canonicalUrl,
} from "@/lib/seo/menu-seo";

type MenuMetadataOptions = {
  /** Open Graph / canonical path (e.g. `/` or `/menu/bonin`). */
  canonicalPath: string;
};

export async function buildMenuMetadata(
  slug: string,
  { canonicalPath }: MenuMetadataOptions,
): Promise<Metadata> {
  const menu = await getMenuBySlug(slug);

  if (!menu) {
    return { title: "Menü bulunamadı" };
  }

  const { title, description, keywords } = buildMenuSeoCopy(menu);
  const canonical = canonicalUrl(canonicalPath);

  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: menu.tenant.name,
      locale: "tr_TR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export async function PublicMenuPage({ slug }: { slug: string }) {
  const menu = await getMenuBySlug(slug);

  if (!menu) notFound();

  const cookieStore = await cookies();
  const fromQrEntry = Boolean(cookieStore.get(QR_ENTRY_COOKIE)?.value);
  const holidayWelcome = shouldShowHolidayWelcome(fromQrEntry);
  const christmasMode = isHolidaySeasonActive();
  const snowfall = isSnowfallActive();

  return (
    <>
      <RestaurantJsonLd menu={menu} />
      <MenuView
        menu={menu}
        holidayWelcome={holidayWelcome}
        christmasMode={christmasMode}
        snowfall={snowfall}
        christmasUi={christmasMode ? christmasUi : undefined}
      />
    </>
  );
}
