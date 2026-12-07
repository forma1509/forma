import type { DemoProduct } from "./demoCatalog";

export function ProductIllustration({
  shape,
  tint,
  accent,
}: {
  shape: DemoProduct["shape"];
  tint: string;
  accent: string;
}) {
  const isDark = shape === "earbuds" || tint.startsWith("#0") || tint.startsWith("#1") || tint.startsWith("#2");

  return (
    <div
      className="relative flex aspect-[4/3] w-full items-center justify-center rounded-xl overflow-hidden"
      style={{
        background: isDark
          ? `radial-gradient(circle at 30% 25%, ${accent}38 0%, #0f172a 70%)`
          : `radial-gradient(circle at 28% 20%, #ffffff 0%, ${tint} 75%)`,
      }}
    >
      <div
        className="pointer-events-none absolute -bottom-6 -right-6 h-24 w-24 rounded-full blur-xl opacity-45"
        style={{ backgroundColor: accent }}
        aria-hidden="true"
      />
      <svg viewBox="0 0 140 110" className="relative h-20 w-24 drop-shadow-md" aria-hidden="true">
        <defs>
          <linearGradient id={`grad-${shape}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isDark ? "#334155" : "#ffffff"} />
            <stop offset="100%" stopColor={isDark ? "#0f172a" : tint} />
          </linearGradient>
        </defs>

        {shape === "earbuds" && (
          <g>
            <ellipse cx="70" cy="94" rx="34" ry="6" fill="#000000" fillOpacity="0.35" />
            <rect
              x="36"
              y="22"
              width="68"
              height="68"
              rx="24"
              fill="url(#grad-earbuds)"
              stroke={accent}
              strokeWidth="2.5"
            />
            <path d="M36 46 H104" stroke={accent} strokeWidth="2" strokeOpacity="0.7" />
            <circle cx="56" cy="35" r="5" fill={accent} />
            <circle cx="84" cy="35" r="5" fill={accent} />
            <rect x="61" y="55" width="18" height="4" rx="2" fill={accent} fillOpacity="0.8" />
          </g>
        )}

        {shape === "gift" && (
          <g>
            <ellipse cx="70" cy="96" rx="38" ry="6" fill="#121829" fillOpacity="0.16" />
            <rect x="34" y="42" width="72" height="50" rx="10" fill="url(#grad-gift)" stroke={accent} strokeWidth="2.5" />
            <rect x="28" y="30" width="84" height="15" rx="6" fill="#ffffff" stroke={accent} strokeWidth="2.5" />
            <rect x="64" y="30" width="12" height="62" fill={accent} fillOpacity="0.88" />
            <path d="M70 30 C52 10 40 24 54 30 M70 30 C88 10 100 24 86 30" fill={accent} fillOpacity="0.25" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {(shape !== "earbuds" && shape !== "gift") && (
          <g>
            <ellipse cx="70" cy="95" rx="32" ry="6" fill="#121829" fillOpacity="0.14" />
            <rect x="40" y="20" width="60" height="70" rx="16" fill="#ffffff" stroke={accent} strokeWidth="2.5" />
            <circle cx="70" cy="52" r="14" fill={accent} fillOpacity="0.2" stroke={accent} strokeWidth="2" />
            <rect x="52" y="74" width="36" height="5" rx="2.5" fill={accent} fillOpacity="0.55" />
          </g>
        )}
      </svg>
    </div>
  );
}
