/** Sayfa altı dekor — kar sezonu (Aralık–Ocak). */
export function HolidaySantaIcon() {
  return (
    <div
      className="pointer-events-none flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:px-4"
      aria-hidden
    >
      <svg
        viewBox="0 0 48 48"
        className="h-12 w-12 drop-shadow-[0_4px_14px_rgba(59,36,22,0.18)]"
        role="img"
        aria-label="Noel"
      >
        <path d="M24 6 38 26H10Z" fill="#B03A3A" />
        <rect x="8" y="24" width="32" height="6" rx="2" fill="#fff" />
        <circle cx="24" cy="31" r="8" fill="#E8C9A8" />
        <path
          d="M12 36c3 5 9 8 12 8s9-3 12-8c-3 2-7 4-12 4s-9-2-12-4z"
          fill="#fff"
        />
        <circle cx="20" cy="30" r="1.25" fill="#3B2416" />
        <circle cx="28" cy="30" r="1.25" fill="#3B2416" />
        <circle cx="24" cy="33" r="1.5" fill="#D28141" opacity="0.9" />
        <circle cx="37" cy="8" r="4" fill="#fff" />
      </svg>
    </div>
  );
}