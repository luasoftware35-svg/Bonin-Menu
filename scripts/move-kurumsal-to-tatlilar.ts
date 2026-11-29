/**
 * Yanlışlıkla açılan Kurumsal kategorisindeki ürünleri Tatlılar'a taşır, kategoriyi siler.
 * npx tsx scripts/move-kurumsal-to-tatlilar.ts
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

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

if (!url || !serviceKey) {
  console.error("Supabase URL ve SUPABASE_SERVICE_ROLE_KEY gerekli.");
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
  const { data: tenant, error: tenantErr } = await supabase
    .from("tenants")
    .select("id")
    .eq("slug", boninMenu.tenant.slug)
    .maybeSingle();

  if (tenantErr || !tenant) {
    console.error(tenantErr?.message ?? "Tenant bulunamadı.");
    process.exit(1);
  }

  const tenantId = tenant.id;

  const { data: tatliCat, error: tatliErr } = await supabase
    .from("categories")
    .select("id")
    .eq("tenant_id", tenantId)
    .eq("slug", "tatlilar")
    .maybeSingle();

  if (tatliErr || !tatliCat) {
    console.error(tatliErr?.message ?? "Tatlılar kategorisi yok.");
    process.exit(1);
  }

  const { data: kurumsalCat } = await supabase
    .from("categories")
    .select("id")
    .eq("tenant_id", tenantId)
    .eq("slug", "kurumsal")
    .maybeSingle();

  if (!kurumsalCat) {
    console.log("Kurumsal kategori yok; atlandı.");
    return;
  }

  const { data: kurumsalProducts } = await supabase
    .from("products")
    .select("id, product_translations(name, locale)")
    .eq("tenant_id", tenantId)
    .eq("category_id", kurumsalCat.id);

  const { data: tatliSort } = await supabase
    .from("products")
    .select("sort_order")
    .eq("tenant_id", tenantId)
    .eq("category_id", tatliCat.id)
    .order("sort_order", { ascending: false })
    .limit(1);

  let nextSort = (tatliSort?.[0]?.sort_order ?? 0) + 1;

  for (const row of kurumsalProducts ?? []) {
    const tr = (row.product_translations as { locale: string; name: string }[] | null)?.find(
      (t) => t.locale === "tr",
    );
    const name = tr?.name ?? "";
    const { error: upErr } = await supabase
      .from("products")
      .update({ category_id: tatliCat.id, sort_order: nextSort })
      .eq("id", row.id);

    if (upErr) {
      console.error("Taşıma", name, upErr.message);
      process.exit(1);
    }
    console.log("  → Tatlılar:", name);
    nextSort += 1;
  }

  const { error: delErr } = await supabase.from("categories").delete().eq("id", kurumsalCat.id);

  if (delErr) {
    console.error("Kategori silinemedi:", delErr.message);
    process.exit(1);
  }

  console.log("Kurumsal kategori silindi. Yeni ürünler (seed):", [...NEW_NAMES].join(", "));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});