"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { LakzoLoadingScreen } from "@/components/loading";

export const LAKZO_SESSION_LOADING_KEY = "lakzo_initial_loading_completed";
export const LAKZO_SPLASH_DURATION_MS = 3000;

export interface LakzoAppGateProps {
  children: ReactNode;
  durationMs?: number;
  messages?: readonly string[];
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emitSplashChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

function readSessionLoadedFlag(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    return window.sessionStorage.getItem(LAKZO_SESSION_LOADING_KEY) === "true";
  } catch {
    return false;
  }
}

function writeSessionLoadedFlag(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.sessionStorage.setItem(LAKZO_SESSION_LOADING_KEY, "true");
  } catch {
    // Ignore storage failures in restricted browsing contexts.
  }
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Global session-level loading gate rendered once in RootLayout.
 * Displays LakzoLoadingScreen for 3000ms on the first visit of a browser session,
 * then persists completion in sessionStorage so navigation and refreshes
 * within the same session do not replay the full-screen loader.
 */
export function LakzoAppGate({
  children,
  durationMs = LAKZO_SPLASH_DURATION_MS,
  messages,
}: LakzoAppGateProps) {
  const hasCompletedInSession = useSyncExternalStore(
    subscribe,
    readSessionLoadedFlag,
    getServerSnapshot
  );

  const [progress, setProgress] = useState<number>(8);
  const [animateExit, setAnimateExit] = useState<boolean>(false);

  useEffect(() => {
    if (hasCompletedInSession) {
      return;
    }

    const stepTimers: ReturnType<typeof setTimeout>[] = [];
    const milestones: readonly { ratio: number; value: number }[] = [
      { ratio: 0.25, value: 35 },
      { ratio: 0.5, value: 68 },
      { ratio: 0.75, value: 90 },
      { ratio: 0.94, value: 100 },
    ];

    for (const milestone of milestones) {
      stepTimers.push(
        setTimeout(() => {
          setProgress(milestone.value);
        }, Math.round(durationMs * milestone.ratio))
      );
    }

    const completionTimer = setTimeout(() => {
      setAnimateExit(true);
      setProgress(100);
      writeSessionLoadedFlag();
      emitSplashChange();
    }, durationMs);

    return () => {
      for (const timer of stepTimers) {
        clearTimeout(timer);
      }
      clearTimeout(completionTimer);
    };
  }, [durationMs, hasCompletedInSession]);

  const isLoading = !hasCompletedInSession;

  return (
    <>
      <LakzoLoadingScreen
        isVisible={isLoading}
        status="loading"
        progress={isLoading ? progress : 100}
        messages={messages}
        messageIntervalMs={750}
        skipExitAnimation={!animateExit}
      />

      <div
        aria-hidden={isLoading}
        inert={isLoading}
        className="min-h-dvh w-full bg-[#FFFFFF] text-[#000000]"
      >
        {children}
      </div>
    </>
  );
}
