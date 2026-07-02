import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type CardProps = {
  children: ReactNode;
  className?: string;
  /** Eleva e ilumina el borde al pasar el mouse. */
  interactive?: boolean;
  onClick?: () => void;
};

export function Card({ children, className, interactive = false, onClick }: CardProps) {
  return (
    <motion.div
      onClick={onClick}
      whileHover={interactive ? { y: -2 } : undefined}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "shadow-card rounded-[var(--radius-card)] border border-border-default bg-card",
        interactive &&
          "cursor-pointer transition-colors duration-200 hover:border-accent/25 hover:bg-card-hover hover:shadow-card-hover",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}
