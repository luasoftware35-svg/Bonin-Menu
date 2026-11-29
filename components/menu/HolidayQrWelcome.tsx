"use client";

import { motion, useReducedMotion } from "framer-motion";
import { fadeUp } from "@/lib/motion";

/** QR misafiri: tek satır şerit (büyük kart yok). */
export function HolidayQrWelcome() {
  const reduced = useReducedMotion();

  return (
    <motion.p
      className="relative z-[2] mx-3 mb-1 text-center sm:mx-4"
      {...fadeUp(!!reduced, 0.04)}
    >
      <span className="holiday-qr-ribbon inline-block rounded-full px-4 py-1.5 text-[11px] font-semibold tracking-wide text-cocoa">
        Mutlu yıllar · BONİN&apos;den sevgilerle
      </span>
    </motion.p>
  );
}