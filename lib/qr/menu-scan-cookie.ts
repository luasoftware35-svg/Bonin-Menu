import type { NextRequest, NextResponse } from "next/server";
import {
  MENU_SCAN_COOKIE,
  MENU_SCAN_COOKIE_MAX_AGE,
} from "@/lib/qr/record-bonin-scan";

export function hasRecentMenuScanCookie(request: NextRequest) {
  return Boolean(request.cookies.get(MENU_SCAN_COOKIE)?.value);
}

export const QR_ENTRY_COOKIE = "bonin_qr_entry";

export function attachMenuScanCookie(response: NextResponse) {
  response.cookies.set(MENU_SCAN_COOKIE, "1", {
    maxAge: MENU_SCAN_COOKIE_MAX_AGE,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  return response;
}

/** Sadece /q ve /qr — yılbaşı bandı için (doğrudan URL sayımı değil). */
export function attachQrEntryCookie(response: NextResponse) {
  response.cookies.set(QR_ENTRY_COOKIE, "1", {
    maxAge: MENU_SCAN_COOKIE_MAX_AGE,
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
  return response;
}

/** QR veya adres çubuğundan doğrudan menü — Google/Instagram tıklaması değil. */
export function isDirectMenuNavigation(request: NextRequest) {
  const mode = request.headers.get("sec-fetch-mode");
  if (mode && mode !== "navigate") return false;

  const referer = request.headers.get("referer");
  if (!referer) return true;

  try {
    const refHost = new URL(referer).hostname.replace(/^www\./, "");
    const host = request.nextUrl.hostname.replace(/^www\./, "");
    return refHost === host;
  } catch {
    return false;
  }
}
