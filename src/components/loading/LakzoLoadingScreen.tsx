"use client";

import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import type { LakzoLoadingScreenProps } from "@/types/loading";
import { LakzoErrorState } from "./LakzoErrorState";
import {
  DEFAULT_LOADING_MESSAGES,
  LakzoLoadingMessage,
} from "./LakzoLoadingMessage";
import { LakzoLogo } from "./LakzoLogo";
import { LakzoProgressIndicator } from "./LakzoProgressIndicator";
import { LakzoTagline } from "./LakzoTagline";

const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function resolveErrorMessage(error: Error | string | null | undefined): string {
  if (!error) {
    return "Something went wrong while loading LAKZO. Please try again.";
  }
  if (typeof error === "string") {
    return error;
  }
  return error.message || "Something went wrong while loading LAKZO.";
}

export function LakzoLoadingScreen({
  isVisible = true,
  progress,
  status = "loading",
  messages = DEFAULT_LOADING_MESSAGES,
  messageIntervalMs = 2000,
  currentMessage,
  error,
  onRetry,
  onTransitionComplete,
  skipExitAnimation = false,
  tagline = "STYLE YOUR WORLD.",
  className = "",
}: LakzoLoadingScreenProps) {
  const prefersReducedMotion = useReducedMotion();
  const isError = status === "error";

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence onExitComplete={onTransitionComplete}>
        {isVisible ? (
          <motion.section
            key="lakzo-loading-screen"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={
              skipExitAnimation
                ? { duration: 0 }
                : prefersReducedMotion
                  ? { duration: 0.15 }
                  : { duration: 0.45, ease: LUXURY_EASE }
            }
            role="status"
            aria-label="Loading LAKZO"
            aria-busy={status === "loading"}
            className={`fixed inset-0 z-50 flex min-h-dvh w-full flex-col items-center justify-center overflow-x-hidden bg-[#FFFFFF] px-6 py-8 text-[#000000] [padding-bottom:max(2rem,env(safe-area-inset-bottom))] [padding-top:max(2rem,env(safe-area-inset-top))] ${className}`.trim()}
          >
            <div className="flex w-full max-w-md flex-col items-center justify-center text-center">
              <LakzoLogo />
              <LakzoTagline text={tagline} className="mt-3 sm:mt-4" />

              {isError ? (
                <LakzoErrorState
                  message={resolveErrorMessage(error)}
                  onRetry={onRetry}
                  className="mt-9 sm:mt-10"
                />
              ) : (
                <>
                  <LakzoProgressIndicator
                    progress={progress}
                    className="mt-9 sm:mt-10"
                  />
                  <LakzoLoadingMessage
                    messages={messages}
                    intervalMs={messageIntervalMs}
                    currentMessage={currentMessage}
                    className="mt-4"
                  />
                </>
              )}
            </div>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </MotionConfig>
  );
}
