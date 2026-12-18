"use client";

import React from "react";
import Link from "next/link";
import { motion } from "motion/react";

interface BaseProps {
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  "data-testid"?: string;
}

interface ButtonModeProps extends BaseProps {
  href?: undefined;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
}

interface LinkModeProps extends BaseProps {
  href: string;
  external?: boolean;
}

export type SculptedPeachGlazeButtonProps = ButtonModeProps | LinkModeProps;

const SIZE_CLASSES = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3.5 text-sm sm:text-base",
  lg: "px-7 py-4 text-base",
};

export function SculptedPeachGlazeButton(props: SculptedPeachGlazeButtonProps) {
  const { children, className = "", size = "md", fullWidth = false } = props;
  const classes = `sculpted-peach-glaze-btn inline-flex items-center justify-center gap-2 select-none tracking-[-0.01em] cursor-pointer ${SIZE_CLASSES[size]} ${fullWidth ? "w-full" : ""} ${className}`;

  if (typeof props.href === "string") {
    if (props.external) {
      return (
        <motion.a
          whileTap={{ scale: 0.968 }}
          transition={{ type: "spring", stiffness: 460, damping: 28 }}
          href={props.href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
          data-testid={props["data-testid"]}
        >
          {children}
        </motion.a>
      );
    }
    return (
      <motion.div
        whileTap={{ scale: 0.968 }}
        transition={{ type: "spring", stiffness: 460, damping: 28 }}
        className={fullWidth ? "w-full" : "inline-block"}
      >
        <Link href={props.href} className={classes} data-testid={props["data-testid"]}>
          {children}
        </Link>
      </motion.div>
    );
  }

  const buttonProps = props as ButtonModeProps;
  const { type = "button", disabled, onClick } = buttonProps;
  return (
    <motion.button
      whileTap={disabled ? undefined : { scale: 0.968 }}
      transition={{ type: "spring", stiffness: 460, damping: 28 }}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={classes}
      data-testid={buttonProps["data-testid"]}
    >
      {children}
    </motion.button>
  );
}
