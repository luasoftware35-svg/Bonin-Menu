/**
 * Tatlılar ürün sırasını seed menü ile eşitler (sort_order).
 * npx tsx scripts/sync-tatlilar-sort-order.ts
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

const tatlilar = boninMenu.categories.find((c) => c.slug === "tatlilar");
if (!tatlilar) {
  console.error("Seed'de tatlilar yok.");
  process.exit(1);
}

async function main() {
  const { data: tenant } = await supabase
    .from("tenants")
    .select("id")
    .eq("slug", boninMenu.tenant.slug)
    .maybeSingle();

  if (!tenant) {
    console.error("Tenant bulunamadı.");
    process.exit(1);
  }

  const { data: cat } = await supabase
    .from("categories")
    .select("id")
    .eq("tenant_id", tenant.id)
    .eq("slug", "tatlilar")
    .maybeSingle();

  if (!cat) {
    console.error("Tatlılar kategorisi yok.");
    process.exit(1);
  }

  const { data: rows, error } = await supabase
    .from("products")
    .select("id, product_translations(name, locale)")
    .eq("tenant_id", tenant.id)
    .eq("category_id", cat.id);

  if (error || !rows) {
    console.error(error?.message ?? "Ürünler okunamadı.");
    process.exit(1);
  }

  const idByName = new Map<string, string>();
  for (const row of rows) {
    const tr = (row.product_translations as { locale: string; name: string }[] | null)?.find(
      (t) => t.locale === "tr",
    );
    const name = tr?.name?.trim();
    if (name) idByName.set(name.toLocaleLowerCase("tr"), row.id);
  }

  let ok = 0;
  let missing = 0;

  for (let i = 0; i < tatlilar.products.length; i++) {
    const name = tatlilar.products[i].name;
    const id = idByName.get(name.toLocaleLowerCase("tr"));
    const sortOrder = i + 1;

    if (!id) {
      console.warn("Eşleşmedi:", name);
      missing += 1;
      continue;
    }

    const { error: upErr } = await supabase
      .from("products")
      .update({ sort_order: sortOrder })
      .eq("id", id);

    if (upErr) {
      console.error(name, upErr.message);
      process.exit(1);
    }
    ok += 1;
  }

  console.log(`Güncellendi: ${ok} ürün sırası. Eşleşmeyen: ${missing}.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});