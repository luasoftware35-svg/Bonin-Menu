import type { SupabaseClient } from "@supabase/supabase-js";

export type QrDailyRow = {
  day: string;
  count: number;
};

export type QrMonthRow = {
  month: string;
  label: string;
  count: number;
};

export type QrStatsSummary = {
  today: number;
  thisMonth: number;
  lastMonth: number;
  allTime: number;
  dailyThisMonth: QrDailyRow[];
  monthly: QrMonthRow[];
};

const TZ = "Europe/Istanbul";

const trMonth = new Intl.DateTimeFormat("tr-TR", {
  month: "long",
  year: "numeric",
  timeZone: TZ,
});

const trDayKey = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function istanbulNowParts() {
  const parts = trDayKey.formatToParts(new Date());
  const y = parts.find((p) => p.type === "year")!.value;
  const m = parts.find((p) => p.type === "month")!.value;
  const d = parts.find((p) => p.type === "day")!.value;
  return { todayKey: `${y}-${m}-${d}`, monthKey: `${y}-${m}` };
}

function toDayKeyInIstanbul(iso: string) {
  return trDayKey.format(new Date(iso));
}

function monthKeyFromIso(iso: string) {
  return toDayKeyInIstanbul(iso).slice(0, 7);
}

export async function loadQrStats(
  supabase: SupabaseClient,
  tenantId: string,
): Promise<QrStatsSummary> {
  const { todayKey, monthKey: thisMonthKey } = istanbulNowParts();
  const [ty, tm] = thisMonthKey.split("-").map(Number);
  const lastMonthDate = new Date(Date.UTC(ty, tm - 2, 1));
  const lastMonthKey = `${lastMonthDate.getUTCFullYear()}-${String(lastMonthDate.getUTCMonth() + 1).padStart(2, "0")}`;
  const twelveMonthsStart = new Date(Date.UTC(ty, tm - 13, 1));

  const { data: rows, error } = await supabase
    .from("qr_scan_events")
    .select("scanned_at")
    .eq("tenant_id", tenantId)
    .gte("scanned_at", twelveMonthsStart.toISOString())
    .order("scanned_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const { count: allTime, error: countError } = await supabase
    .from("qr_scan_events")
    .select("id", { count: "exact", head: true })
    .eq("tenant_id", tenantId);

  if (countError) {
    throw new Error(countError.message);
  }

  const events = rows ?? [];

  let today = 0;
  let thisMonth = 0;
  let lastMonth = 0;

  const dailyMap = new Map<string, number>();
  const monthlyMap = new Map<string, number>();

  for (const row of events) {
    const day = toDayKeyInIstanbul(row.scanned_at);
    const month = monthKeyFromIso(row.scanned_at);

    if (day === todayKey) today += 1;
    if (month === thisMonthKey) {
      thisMonth += 1;
      dailyMap.set(day, (dailyMap.get(day) ?? 0) + 1);
    }
    if (month === lastMonthKey) lastMonth += 1;
    monthlyMap.set(month, (monthlyMap.get(month) ?? 0) + 1);
  }

  const dailyThisMonth = Array.from(dailyMap.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([day, count]) => ({ day, count }));

  const monthly = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([month, count]) => {
      const [y, m] = month.split("-").map(Number);
      const label = trMonth.format(new Date(Date.UTC(y, m - 1, 1)));
      return { month, label, count };
    });

  return {
    today,
    thisMonth,
    lastMonth,
    allTime: allTime ?? 0,
    dailyThisMonth,
    monthly,
  };
}
