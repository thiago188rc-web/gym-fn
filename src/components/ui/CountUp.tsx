import { animate, useMotionValue, useTransform, motion } from "framer-motion";
import { useEffect } from "react";

/**
 * Número que cuenta de 0 al valor al montar. Da la sensación de "sistema vivo".
 * Respeta prefers-reduced-motion (cae directo al valor final).
 */
export function CountUp({
  value,
  duration = 0.7,
  className,
  prefix = "",
}: {
  value: number;
  duration?: number;
  className?: string;
  prefix?: string;
}) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => prefix + Math.round(v).toLocaleString("es-AR"));

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      mv.set(value);
      return;
    }
    const controls = animate(mv, value, { duration, ease: [0.22, 1, 0.36, 1] });
    return controls.stop;
  }, [value, duration, mv]);

  return <motion.span className={className}>{rounded}</motion.span>;
}
