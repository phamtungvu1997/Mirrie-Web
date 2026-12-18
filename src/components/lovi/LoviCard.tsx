import React from "react";

interface LoviCardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
}

const PAD_MAP = {
  none: "",
  sm: "p-4 sm:p-5",
  md: "p-5 sm:p-7",
  lg: "p-6 sm:p-9",
};

export function LoviCard({ children, className = "", padding = "md" }: LoviCardProps) {
  return <div className={`lovi-card ${PAD_MAP[padding]} ${className}`}>{children}</div>;
}
