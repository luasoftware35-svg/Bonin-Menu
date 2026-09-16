import { type NextRequest, NextResponse } from "next/server";
import {
  attachMenuScanCookie,
  hasRecentMenuScanCookie,
  isDirectMenuNavigation,
} from "@/lib/qr/menu-scan-cookie";
import { recordBoninQrScan } from "@/lib/qr/record-bonin-scan";
import { updateSession } from "@/lib/supabase/middleware";
import { getSupabaseAnonEnv } from "@/lib/supabase/env";
import { createServerClient } from "@supabase/ssr";

async function maybeRecordHomeMenuScan(
  request: NextRequest,
  response: NextResponse,
): Promise<NextResponse> {
  if (request.method !== "GET") return response;
  if (request.nextUrl.pathname !== "/") return response;
  if (hasRecentMenuScanCookie(request)) return response;
  if (!isDirectMenuNavigation(request)) return response;

  const { url, anonKey } = getSupabaseAnonEnv();
  if (!url || !anonKey) return response;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: () => {},
    },
  });

  await recordBoninQrScan(supabase);
  return attachMenuScanCookie(response);
}

export async function middleware(request: NextRequest) {
  const response = await updateSession(request);
  return maybeRecordHomeMenuScan(request, response);
}

export const config = {
  matcher: ["/admin/:path*", "/"],
};
