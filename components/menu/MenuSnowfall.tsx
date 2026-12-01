"use client";

import { useReducedMotion } from "framer-motion";
import { useMemo, type CSSProperties } from "react";

const FLAKE_COUNT = 32;

type Flake = {
  id: number;
  left: number;
  delay: number;
  duration: number;
  size: number;
  drift: number;
  opacity: number;
  glyph: boolean;
};

function buildFlakes(): Flake[] {
  return Array.from({ length: FLAKE_COUNT }, (_, i) => {
    const n = i + 1;
    return {
      id: i,
      left: (n * 37) % 100,
      delay: (n * 0.41) % 9,
      duration: 11 + (n % 8) * 1.4,
      size: 3 + (n % 4),
      drift: (n % 2 === 0 ? 1 : -1) * (14 + (n % 22)),
      opacity: 0.35 + (n % 5) * 0.1,
      glyph: n % 7 === 0,
    };
  });
}

/** Hafif düşen kar — tıklamayı engellemez, Bonin krem tonuna uyumlu. */
export function MenuSnowfall() {
  const reduced = useReducedMotion();
  const flakes = useMemo(() => buildFlakes(), []);

  if (reduced) return null;

  return (
    <div
      className="menu-snowfall pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      aria-hidden
    >
      {flakes.map((f) =>
        f.glyph ? (
          <span
            key={f.id}
            className="menu-snowflake menu-snowflake--glyph"
            style={
              {
                left: `${f.left}%`,
                animationDelay: `${f.delay}s`,
                animationDuration: `${f.duration}s`,
                fontSize: `${f.size + 7}px`,
                opacity: f.opacity,
                "--snow-drift": `${f.drift}px`,
              } as CSSProperties
            }
          >
            ❄
          </span>
        ) : (
          <span
            key={f.id}
            className="menu-snowflake"
            style={
              {
                left: `${f.left}%`,
                width: f.size,
                height: f.size,
                animationDelay: `${f.delay}s`,
                animationDuration: `${f.duration}s`,
                opacity: f.opacity,
                "--snow-drift": `${f.drift}px`,
              } as CSSProperties
            }
          />
        ),
      )}
    </div>
  );
}