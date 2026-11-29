/**
 * Yeni ürün görsellerine cache-bust parametresi ekler.
 * npx tsx scripts/bust-menu-image-urls.ts
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { boninMenu } from "../lib/seed/bonin";

function loadEnvLocal() {
  try {
    const raw = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of raw.split("\n")) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2]!.trim();
    }
  } catch {
    /* ignore */
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
if (!url || !serviceKey) {
  console.error("Supabase anahtarları gerekli.");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const NEW_NAMES = new Set(
  boninMenu.categories
    .find((c) => c.slug === "tatlilar")
    ?.products.filter((p) => p.isNew)
    .map((p) => p.name) ?? [],
);

async function main() {
  const { data: rows } = await supabase
    .from("product_translations")
    .select("name, product_id, products(image_url)")
    .eq("locale", "tr");

  for (const row of rows ?? []) {
    if (!NEW_NAMES.has(row.name)) continue;
    const imageUrl = (row.products as { image_url: string | null } | null)?.image_url;
    if (!imageUrl?.startsWith("/menu/")) continue;
    const base = imageUrl.split("?")[0];
    const next = `${base}?v=2`;
    if (imageUrl === next) continue;

    const { error } = await supabase
      .from("products")
      .update({ image_url: next })
      .eq("id", row.product_id);

    if (error) {
      console.error(row.name, error.message);
      process.exit(1);
    }
    console.log(row.name, "→", next);
  }
}

main();