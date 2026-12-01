"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";

const FLAKE_COUNT = 44;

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
      duration: 9 + (n % 8) * 1.1,
      size: 4 + (n % 5),
      drift: (n % 2 === 0 ? 1 : -1) * (18 + (n % 28)),
      opacity: 0.55 + (n % 4) * 0.12,
      glyph: n % 4 === 0,
    };
  });
}

/** Hafif düşen kar — tıklamayı engellemez, Bonin krem tonuna uyumlu. */
export function MenuSnowfall() {
  const reduced = useReducedMotion();
  const flakes = useMemo(() => buildFlakes(), []);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (reduced || !mounted) return null;

  const layer = (
    <div
      className="menu-snowfall pointer-events-none fixed inset-0 z-[40] overflow-hidden"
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
                fontSize: `${f.size + 9}px`,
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

  return createPortal(layer, document.body);
}