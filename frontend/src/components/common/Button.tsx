import type { ButtonHTMLAttributes } from "react";
import clsx from "clsx";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
}

const VARIANT_CLASSES: Record<string, string> = {
  primary: "bg-signal-500 text-ink-950 hover:bg-signal-400 disabled:bg-ink-600 disabled:text-ink-400",
  secondary: "bg-ink-700 text-ink-100 hover:bg-ink-600",
  ghost: "bg-transparent text-ink-300 hover:bg-ink-800 hover:text-ink-100",
  danger: "bg-transparent text-red-400 hover:bg-red-500/10",
};

const SIZE_CLASSES: Record<string, string> = {
  sm: "px-3 py-1.5 text-sm",
  md: "px-4 py-2 text-sm",
};

export function Button({ variant = "primary", size = "md", className, ...props }: ButtonProps) {
  return (
    <button
      className={clsx(
        "rounded-lg font-medium transition-colors disabled:cursor-not-allowed",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    />
  );
}
