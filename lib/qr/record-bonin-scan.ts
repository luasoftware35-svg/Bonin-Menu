import type { SupabaseClient } from "@supabase/supabase-js";

export const MENU_SCAN_COOKIE = "bonin_menu_scan";
export const MENU_SCAN_COOKIE_MAX_AGE = 30 * 60;

export async function recordBoninQrScan(
  supabase: SupabaseClient,
): Promise<string | null> {
  const { error } = await supabase.rpc("record_qr_scan", { p_slug: "bonin" });
  if (error) {
    console.error("[qr] record_qr_scan failed:", error.message);
    return error.message;
  }
  return null;
}
