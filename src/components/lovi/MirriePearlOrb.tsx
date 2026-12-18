"use client";

import React from "react";
import { motion } from "motion/react";

interface MirriePearlOrbProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: "h-10 w-10",
  md: "h-14 w-14",
  lg: "h-24 w-24",
};

/**
 * Floating 3D soft-white pearl sphere with whisper blush/periwinkle halo
 * and calm breathing float.
 */
export function MirriePearlOrb({ size = "md", className = "" }: MirriePearlOrbProps) {
  return (
    <motion.div
      aria-hidden="true"
      className={`relative inline-flex items-center justify-center shrink-0 ${SIZE_MAP[size]} ${className}`}
      animate={{ y: [0, -4, 0], scale: [1, 1.025, 1] }}
      transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
    >
      {/* Whisper ambient halo */}
      <span
        className="absolute -inset-2 rounded-full blur-md opacity-75"
        style={{
          background:
            "radial-gradient(circle at 35% 30%, rgba(252, 234, 241, 0.95) 0%, rgba(235, 233, 251, 0.85) 55%, rgba(255, 255, 255, 0) 100%)",
        }}
      />
      {/* Sculpted luminous pearl */}
      <span
        className="relative h-full w-full rounded-full"
        style={{
          background:
            "radial-gradient(circle at 32% 26%, #FFFFFF 0%, #FDF9FC 42%, #EBE9FB 78%, #FCEAF1 100%)",
          boxShadow:
            "inset -4px -6px 12px rgba(89, 101, 232, 0.14), inset 3px 4px 8px rgba(255, 255, 255, 0.95), 0 8px 20px rgba(89, 101, 232, 0.16)",
        }}
      >
        <span
          className="absolute left-[22%] top-[18%] h-[26%] w-[30%] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 75%)",
          }}
        />
      </span>
    </motion.div>
  );
}
