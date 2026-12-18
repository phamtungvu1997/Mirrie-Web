import React from "react";

interface FrostedIridescentCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  padding?: "none" | "sm" | "md" | "lg";
}

const PAD_CLASSES = {
  none: "",
  sm: "p-4 sm:p-5",
  md: "p-5 sm:p-7",
  lg: "p-6 sm:p-9",
};

export function FrostedIridescentCard({
  children,
  padding = "md",
  className = "",
  ...rest
}: FrostedIridescentCardProps) {
  return (
    <div className={`frosted-iridescent-card ${PAD_CLASSES[padding]} ${className}`} {...rest}>
      {children}
    </div>
  );
}
