"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";

interface LoviPrimaryButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  fullWidth?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  "data-testid"?: string;
}

const SIZE_CLASSES = {
  sm: "px-4 py-2 text-xs sm:text-sm",
  md: "px-6 py-3.5 text-sm sm:text-base",
  lg: "px-7 py-4 text-base",
};

export function LoviPrimaryButton({
  children,
  href,
  onClick,
  type = "button",
  disabled = false,
  fullWidth = false,
  size = "md",
  className = "",
  "data-testid": testId,
}: LoviPrimaryButtonProps) {
  const baseClasses = `lovi-primary-btn inline-flex items-center justify-center gap-2 select-none cursor-pointer ${SIZE_CLASSES[size]} ${fullWidth ? "w-full" : ""} ${className}`;

  if (href) {
    const isExternalOrDeep = /^(https?:|mirrie:|mailto:)/i.test(href);
    if (isExternalOrDeep) {
      return (
        <motion.a
          href={href}
          data-testid={testId}
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.98 }}
          transition={{ type: "spring", stiffness: 420, damping: 28 }}
          className={baseClasses}
        >
          {children}
        </motion.a>
      );
    }
    return (
      <motion.div
        whileHover={{ scale: 1.015 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 28 }}
        className={fullWidth ? "w-full" : "inline-block"}
      >
        <Link href={href} data-testid={testId} className={baseClasses}>
          {children}
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      data-testid={testId}
      whileHover={disabled ? undefined : { scale: 1.015 }}
      whileTap={disabled ? undefined : { scale: 0.98 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={baseClasses}
    >
      {children}
    </motion.button>
  );
}
