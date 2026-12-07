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
  return (
    <div
      className="flex aspect-square w-full items-center justify-center rounded-xl overflow-hidden"
      style={{ backgroundColor: tint }}
    >
      <svg viewBox="0 0 120 120" className="h-20 w-20" aria-hidden="true">
        {shape === "dress" && (
          <g fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M42 22 L52 30 L68 30 L78 22 L88 38 L75 46 L72 40 L84 98 L36 98 L48 40 L45 46 L32 38 Z" fill="#fff" />
            <path d="M47 64 H73" strokeOpacity="0.45" />
          </g>
        )}
        {shape === "bottle" && (
          <g fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="46" y="18" width="28" height="14" rx="4" fill="#fff" />
            <rect x="38" y="34" width="44" height="68" rx="14" fill="#fff" />
            <rect x="46" y="54" width="28" height="26" rx="5" fill={tint} strokeOpacity="0.6" />
          </g>
        )}
        {shape === "cake" && (
          <g fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M26 62 H94 V92 C94 96 90 98 86 98 H34 C30 98 26 96 26 92 Z" fill="#fff" />
            <path d="M26 62 C36 72 46 56 60 66 C74 56 84 72 94 62" />
            <circle cx="60" cy="36" r="10" fill={accent} fillOpacity="0.2" />
            <path d="M60 46 V62" />
          </g>
        )}
        {shape === "earbuds" && (
          <g fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="30" y="34" width="60" height="58" rx="20" fill="#fff" />
            <path d="M30 56 H90" />
            <circle cx="48" cy="45" r="4" fill={accent} />
            <circle cx="72" cy="45" r="4" fill={accent} />
          </g>
        )}
        {shape === "ring" && (
          <g fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="60" cy="68" r="26" fill="#fff" />
            <polygon points="60,22 72,34 60,44 48,34" fill={tint} />
          </g>
        )}
        {shape === "toy" && (
          <g fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="28" y="32" width="64" height="56" rx="16" fill="#fff" />
            <circle cx="48" cy="56" r="6" fill={accent} />
            <circle cx="72" cy="56" r="6" fill={accent} />
            <path d="M50 72 Q60 80 70 72" />
          </g>
        )}
        {shape === "jar" && (
          <g fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="40" y="22" width="40" height="12" rx="4" fill="#fff" />
            <rect x="34" y="36" width="52" height="62" rx="12" fill="#fff" />
            <path d="M34 64 H86" strokeOpacity="0.4" />
            <circle cx="60" cy="50" r="6" fill={accent} fillOpacity="0.25" />
          </g>
        )}
        {shape === "gift" && (
          <g fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="28" y="46" width="64" height="50" rx="8" fill="#fff" />
            <rect x="24" y="36" width="72" height="14" rx="4" fill="#fff" />
            <path d="M60 36 V96" />
            <path d="M60 36 C46 22 38 30 48 36 M60 36 C74 22 82 30 72 36" />
          </g>
        )}
      </svg>
    </div>
  );
}
