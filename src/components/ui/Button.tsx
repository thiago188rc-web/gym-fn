import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md";

type ButtonProps = {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  title?: string;
};

const base =
  "inline-flex items-center justify-center gap-2 font-semibold rounded-[var(--radius-control)] " +
  "transition-colors duration-150 outline-none whitespace-nowrap";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-ink hover:bg-accent-hover glow-accent",
  secondary:
    "bg-card text-fg border border-border-default hover:border-accent/30 hover:bg-card-hover",
  ghost: "text-fg-secondary hover:text-fg hover:bg-card-hover",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-11 px-5 text-sm",
};

export function Button({
  children,
  variant = "primary",
  size = "md",
  className,
  onClick,
  type = "button",
  title,
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      title={title}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
      className={cn(base, variants[variant], sizes[size], className)}
    >
      {children}
    </motion.button>
  );
}

/** Botón circular de icono (ej: WhatsApp). */
export function IconButton({
  children,
  onClick,
  title,
  tone = "accent",
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  title?: string;
  tone?: "accent" | "danger" | "neutral";
  className?: string;
}) {
  const tones: Record<string, string> = {
    accent: "bg-accent/12 text-accent hover:bg-accent/22",
    danger: "bg-danger/12 text-danger hover:bg-danger/20",
    neutral: "bg-white/5 text-fg-secondary hover:bg-white/10 hover:text-fg",
  };
  return (
    <motion.button
      type="button"
      title={title}
      onClick={onClick}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-[12px] transition-colors duration-150",
        tones[tone],
        className,
      )}
    >
      {children}
    </motion.button>
  );
}
