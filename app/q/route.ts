import { NextResponse } from "next/server";
import { recordBoninQrScan } from "@/lib/qr/record-bonin-scan";
import { attachMenuScanCookie, attachQrEntryCookie } from "@/lib/qr/menu-scan-cookie";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/** QR kod bu adrese gelir; tarama kaydedilir ve menüye yönlendirilir. */
export async function GET(request: Request) {
  const supabase = getSupabaseServerClient();
  if (supabase) {
    await recordBoninQrScan(supabase);
  } else {
    console.error("[qr] Supabase client not configured");
  }

  const url = new URL("/", request.url);
  const response = NextResponse.redirect(url, 302);
  attachMenuScanCookie(response);
  return attachQrEntryCookie(response);
}
