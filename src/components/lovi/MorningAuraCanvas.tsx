"use client";

import React from "react";

interface MorningAuraCanvasProps {
  /** 0.0 (cool periwinkle PM mist) to 1.0 (warm morning sunlight + rose blush) */
  warmth?: number;
}

/**
 * Airy top-of-page morning sunlight, rose-blush & periwinkle mist aura
 * fading seamlessly into #F7F7FA cloud-white. Zero harsh edges, respects prefers-reduced-motion.
 */
export function MorningAuraCanvas({ warmth = 0.72 }: MorningAuraCanvasProps) {
  const clamped = Math.max(0, Math.min(1, warmth));
  const sunOpacity = (0.45 + clamped * 0.35).toFixed(2);
  const blushOpacity = (0.40 + clamped * 0.28).toFixed(2);
  const mistOpacity = (0.78 - clamped * 0.22).toFixed(2);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[560px] overflow-hidden"
    >
      <div
        className="morning-aura-drift absolute inset-0"
        style={{
          background: [
            `radial-gradient(52% 68% at 14% 6%, rgba(251, 242, 224, ${sunOpacity}) 0%, rgba(251, 242, 224, 0) 72%)`,
            `radial-gradient(50% 66% at 86% 8%, rgba(235, 233, 251, ${mistOpacity}) 0%, rgba(235, 233, 251, 0) 72%)`,
            `radial-gradient(46% 58% at 52% 4%, rgba(252, 234, 241, ${blushOpacity}) 0%, rgba(252, 234, 241, 0) 70%)`,
          ].join(", "),
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-44"
        style={{
          background: "linear-gradient(180deg, rgba(247, 247, 250, 0) 0%, #F7F7FA 100%)",
        }}
      />
    </div>
  );
}
