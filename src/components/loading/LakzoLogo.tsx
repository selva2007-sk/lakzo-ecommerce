"use client";

import { motion, useReducedMotion } from "framer-motion";

export interface LakzoLogoProps {
  className?: string;
}

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function LakzoLogo({ className = "" }: LakzoLogoProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.h1
      initial={
        prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 6 }
      }
      animate={
        prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }
      }
      transition={
        prefersReducedMotion
          ? { duration: 0.2 }
          : { duration: 0.75, ease: LUXURY_EASE }
      }
      className={`select-none text-center font-sans text-[clamp(2.5rem,9vw,4.75rem)] font-bold uppercase leading-none tracking-[0.3em] pl-[0.3em] text-[#000000] ${className}`.trim()}
    >
      LAKZO
    </motion.h1>
  );
}
