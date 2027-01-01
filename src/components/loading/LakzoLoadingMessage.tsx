"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export const DEFAULT_LOADING_MESSAGES = [
  "Preparing your experience...",
  "Discovering the latest styles...",
  "Loading fashion and beauty...",
  "Almost ready...",
] as const;

export interface LakzoLoadingMessageProps {
  messages?: readonly string[];
  intervalMs?: number;
  currentMessage?: string;
  className?: string;
}

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface MessageViewportProps {
  messages: readonly string[];
  intervalMs: number;
  currentMessage?: string;
  className: string;
}

function MessageViewport({
  messages,
  intervalMs,
  currentMessage,
  className,
}: MessageViewportProps) {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (currentMessage || messages.length <= 1) {
      return;
    }

    const timer = setInterval(() => {
      setIndex((prev) => {
        if (prev >= messages.length - 1) {
          return prev;
        }
        return prev + 1;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [currentMessage, intervalMs, messages.length]);

  const activeText =
    currentMessage ?? messages[Math.min(index, messages.length - 1)] ?? "";

  return (
    <div
      className={`relative flex min-h-[1.25rem] w-full items-center justify-center px-4 text-center ${className}`.trim()}
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        <motion.p
          key={activeText}
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }
          }
          animate={
            prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
          }
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.12 }
              : { duration: 0.32, ease: LUXURY_EASE }
          }
          className="absolute inset-x-0 text-center text-xs font-normal tracking-[0.04em] text-[#666666] sm:text-[13px]"
        >
          {activeText}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

export function LakzoLoadingMessage({
  messages = DEFAULT_LOADING_MESSAGES,
  intervalMs = 2000,
  currentMessage,
  className = "",
}: LakzoLoadingMessageProps) {
  return (
    <MessageViewport
      key={messages.join("\0")}
      messages={messages}
      intervalMs={intervalMs}
      currentMessage={currentMessage}
      className={className}
    />
  );
}
