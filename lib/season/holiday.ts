const TZ = "Europe/Istanbul";

function istanbulMonthDay(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const month = Number(parts.find((p) => p.type === "month")!.value);
  const day = Number(parts.find((p) => p.type === "day")!.value);
  return { month, day };
}

/** 15 Aralık – 6 Ocak (Türkiye saati). Önizleme: NEXT_PUBLIC_HOLIDAY_FORCE=1 */
export function isHolidaySeasonActive(now = new Date()): boolean {
  if (process.env.NEXT_PUBLIC_HOLIDAY_FORCE === "1") return true;
  const { month, day } = istanbulMonthDay(now);
  if (month === 12 && day >= 15) return true;
  if (month === 1 && day <= 6) return true;
  return false;
}

/** Kar tanesi efekti: 1 Aralık – 6 Ocak. Aynı HOLIDAY_FORCE ile yerelde önizleme. */
export function isSnowfallActive(now = new Date()): boolean {
  if (process.env.NEXT_PUBLIC_HOLIDAY_FORCE === "1") return true;
  const { month, day } = istanbulMonthDay(now);
  if (month === 12) return true;
  if (month === 1 && day <= 6) return true;
  return false;
}

/** QR ile giren misafir: sezon + (QR cookie veya önizleme). */
export function shouldShowHolidayWelcome(fromQrEntry: boolean): boolean {
  if (!isHolidaySeasonActive()) return false;
  if (process.env.NEXT_PUBLIC_HOLIDAY_QR_PREVIEW === "1") return true;
  return fromQrEntry;
}