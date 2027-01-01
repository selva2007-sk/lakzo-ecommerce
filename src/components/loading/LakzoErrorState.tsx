"use client";

import { motion, useReducedMotion } from "framer-motion";

export interface LakzoErrorStateProps {
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function LakzoErrorState({
  message,
  onRetry,
  className = "",
}: LakzoErrorStateProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      role="alert"
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
      animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.15 : 0.35 }}
      className={`flex max-w-xs flex-col items-center gap-4 text-center ${className}`.trim()}
    >
      <div className="flex flex-col items-center gap-1.5">
        <p className="text-[11px] font-medium uppercase tracking-[0.24em] pl-[0.24em] text-[#000000]">
          Unable to continue
        </p>
        <p className="text-xs leading-relaxed text-[#666666] sm:text-[13px]">
          {message}
        </p>
      </div>

      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#000000] transition-colors duration-200 hover:bg-[#000000] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000]"
        >
          Try again
        </button>
      ) : null}
    </motion.div>
  );
}
