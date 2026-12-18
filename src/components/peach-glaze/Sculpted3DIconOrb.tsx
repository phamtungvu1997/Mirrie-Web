import React from "react";

export type OrbVariant = "droplet" | "dropper" | "hair-wave" | "nail-dome" | "shield" | "timer" | "spark";

interface Sculpted3DIconOrbProps {
  variant: OrbVariant;
  size?: number;
  className?: string;
}

export function Sculpted3DIconOrb({ variant, size = 48, className = "" }: Sculpted3DIconOrbProps) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-2xl ${className}`}
      style={{
        width: size,
        height: size,
        background:
          "radial-gradient(85% 85% at 24% 18%, rgba(250, 212, 200, 0.36) 0%, rgba(232, 147, 130, 0.22) 48%, rgba(28, 6, 38, 0.72) 100%)",
        boxShadow:
          "inset 0 1.25px 1.5px rgba(250, 212, 200, 0.65), inset 0 -4px 8px rgba(28, 6, 38, 0.55), 3px 8px 18px rgba(11, 1, 16, 0.55)",
        border: "1px solid rgba(250, 212, 200, 0.28)",
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" width={size * 0.72} height={size * 0.72} fill="none">
        <defs>
          <radialGradient id={`glaze-${variant}`} cx="28%" cy="22%" r="76%">
            <stop offset="0%" stopColor="#FFF6F3" stopOpacity="0.95" />
            <stop offset="32%" stopColor="#FAD4C8" stopOpacity="0.88" />
            <stop offset="72%" stopColor="#E89382" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#6D2856" stopOpacity="0.9" />
          </radialGradient>
        </defs>

        {variant === "droplet" && (
          <>
            <path
              d="M24 6C24 6 11 20.8 11 29.5C11 36.7 16.8 42 24 42C31.2 42 37 36.7 37 29.5C37 20.8 24 6 24 6Z"
              fill={`url(#glaze-${variant})`}
            />
            <path d="M18.5 23.5C17 26.8 17.2 31.2 19.6 34" stroke="#FFF6F3" strokeWidth="2.1" strokeLinecap="round" strokeOpacity="0.85" />
          </>
        )}

        {variant === "dropper" && (
          <>
            <rect x="20" y="6" width="8" height="7" rx="3.5" fill="#FAD4C8" fillOpacity="0.9" />
            <rect x="17" y="13" width="14" height="4" rx="2" fill="#E89382" />
            <rect x="13" y="17" width="22" height="24" rx="7" fill={`url(#glaze-${variant})`} />
            <path d="M17.5 21.5V34.5" stroke="#FFF6F3" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.8" />
          </>
        )}

        {variant === "hair-wave" && (
          <>
            <path
              d="M11 34C14 23 19 14 25 11C31 8 36 13 33 20C30 27 23 26 22 33C21.5 36.5 25 39 31 37"
              stroke={`url(#glaze-${variant})`}
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path
              d="M15 26C17.5 19.5 21.5 15 25.5 13.5"
              stroke="#FFF6F3"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeOpacity="0.85"
            />
          </>
        )}

        {variant === "nail-dome" && (
          <>
            <path
              d="M14 22C14 13.2 18.5 8 24 8C29.5 8 34 13.2 34 22V34C34 38.4 30.4 41 24 41C17.6 41 14 38.4 14 34V22Z"
              fill={`url(#glaze-${variant})`}
            />
            <path d="M18.5 16.5C18.5 13 20.5 11.2 22.8 11" stroke="#FFF6F3" strokeWidth="2.1" strokeLinecap="round" strokeOpacity="0.85" />
          </>
        )}

        {variant === "shield" && (
          <>
            <path
              d="M24 7L37 12.5V23.5C37 32.2 31.2 38.4 24 41C16.8 38.4 11 32.2 11 23.5V12.5L24 7Z"
              fill={`url(#glaze-${variant})`}
            />
            <path d="M19 24.2L22.5 27.6L29.5 20.2" stroke="#1C0626" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {variant === "timer" && (
          <>
            <circle cx="24" cy="26" r="14" fill={`url(#glaze-${variant})`} />
            <rect x="20" y="7" width="8" height="3.5" rx="1.75" fill="#FAD4C8" />
            <path d="M24 19V26L29 29" stroke="#1C0626" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {variant === "spark" && (
          <>
            <path
              d="M24 6C25.8 16.2 31.8 22.2 42 24C31.8 25.8 25.8 31.8 24 42C22.2 31.8 16.2 25.8 6 24C16.2 22.2 22.2 16.2 24 6Z"
              fill={`url(#glaze-${variant})`}
            />
          </>
        )}
      </svg>
    </span>
  );
}
