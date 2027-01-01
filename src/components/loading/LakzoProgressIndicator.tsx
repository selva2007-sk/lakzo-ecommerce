"use client";

import { motion, useReducedMotion } from "framer-motion";

export interface LakzoProgressIndicatorProps {
  /** Progress percentage from 0 to 100. Omit for indeterminate sweep. */
  progress?: number;
  /** Accessible label describing what is loading. */
  label?: string;
  className?: string;
}

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function LakzoProgressIndicator({
  progress,
  label = "Application loading progress",
  className = "",
}: LakzoProgressIndicatorProps) {
  const prefersReducedMotion = useReducedMotion();
  const isDeterminate = typeof progress === "number" && Number.isFinite(progress);
  const clampedProgress = isDeterminate
    ? Math.min(100, Math.max(0, progress))
    : undefined;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: prefersReducedMotion ? 0.15 : 0.45, delay: prefersReducedMotion ? 0 : 0.24 }}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={
        clampedProgress !== undefined ? Math.round(clampedProgress) : undefined
      }
      className={`h-[1.5px] w-44 overflow-hidden bg-[#E5E5E5] sm:w-56 ${className}`.trim()}
    >
      {isDeterminate && clampedProgress !== undefined ? (
        <motion.div
          className="h-full w-full origin-left bg-[#000000]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: clampedProgress / 100 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.01 }
              : { duration: 0.35, ease: LUXURY_EASE }
          }
        />
      ) : (
        <div className="lakzo-indeterminate-bar h-full w-2/3 bg-[#000000]" />
      )}
    </motion.div>
  );
}
