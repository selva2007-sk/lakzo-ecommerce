"use client";

import { motion, useReducedMotion } from "framer-motion";

export interface LakzoTaglineProps {
  text?: string;
  className?: string;
}

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function LakzoTagline({
  text = "STYLE YOUR WORLD.",
  className = "",
}: LakzoTaglineProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.p
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
      animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      transition={
        prefersReducedMotion
          ? { duration: 0.2 }
          : { duration: 0.6, delay: 0.16, ease: LUXURY_EASE }
      }
      className={`select-none text-center text-[10px] font-medium uppercase tracking-[0.38em] pl-[0.38em] text-[#666666] sm:text-xs ${className}`.trim()}
    >
      {text}
    </motion.p>
  );
}
