"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { InitializationStatus, InitializationTask } from "@/types/loading";

export interface UseAppInitializationOptions {
  /** Real startup tasks executed sequentially or concurrently as the app boots. */
  tasks?: readonly InitializationTask[];
  /** Maximum time allowed for initialization before aborting to prevent infinite loading. */
  timeoutMs?: number;
  /** Whether initialization starts automatically on mount. Defaults to true. */
  autoStart?: boolean;
}

export interface UseAppInitializationResult {
  status: InitializationStatus;
  progress: number;
  activeMessage?: string;
  error: Error | null;
  retry: () => void;
}

const DEFAULT_TIMEOUT_MS = 12_000;

/**
 * Default browser readiness task: ensures web fonts and the initial frame
 * are ready without introducing any artificial fixed delay.
 */
async function waitForBrowserReadiness(signal: AbortSignal): Promise<void> {
  if (signal.aborted) {
    throw new DOMException("Initialization aborted", "AbortError");
  }

  if (typeof document !== "undefined" && "fonts" in document) {
    // Cap font-wait at 1500ms so third-party extension fonts cannot stall startup,
    // while still resolving immediately whenever fonts are already ready.
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => {
        setTimeout(resolve, 1500);
      }),
    ]);
  }

  if (signal.aborted) {
    throw new DOMException("Initialization aborted", "AbortError");
  }

  await new Promise<void>((resolve, reject) => {
    const onAbort = () => {
      reject(new DOMException("Initialization aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });

    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        signal.removeEventListener("abort", onAbort);
        resolve();
      });
    } else {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }
  });
}

const DEFAULT_TASKS: readonly InitializationTask[] = [
  {
    id: "browser-readiness",
    run: waitForBrowserReadiness,
  },
];

/**
 * Drives application initialization from real async tasks with timeout protection
 * and recoverable error handling—never using artificial fixed delays.
 */
export function useAppInitialization(
  options: UseAppInitializationOptions = {}
): UseAppInitializationResult {
  const {
    tasks = DEFAULT_TASKS,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    autoStart = true,
  } = options;

  const [status, setStatus] = useState<InitializationStatus>("loading");
  const [progress, setProgress] = useState<number>(0);
  const [activeMessage, setActiveMessage] = useState<string | undefined>(
    undefined
  );
  const [error, setError] = useState<Error | null>(null);
  const [runId, setRunId] = useState<number>(0);

  const tasksRef = useRef(tasks);

  useEffect(() => {
    tasksRef.current = tasks;
  }, [tasks]);

  const retry = useCallback(() => {
    setError(null);
    setProgress(0);
    setStatus("loading");
    setRunId((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!autoStart) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    let didTimeout = false;

    const timeoutHandle = setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, timeoutMs);

    const runInitialization = async () => {
      const currentTasks = tasksRef.current;
      const total = currentTasks.length;

      setStatus("loading");
      setError(null);
      setProgress(total === 0 ? 100 : 8);

      if (total === 0) {
        setStatus("ready");
        return;
      }

      try {
        for (let index = 0; index < total; index += 1) {
          if (signal.aborted) {
            throw new DOMException("Initialization aborted", "AbortError");
          }

          const task = currentTasks[index];
          if (task.message) {
            setActiveMessage(task.message);
          }

          await task.run(signal);

          if (signal.aborted) {
            throw new DOMException("Initialization aborted", "AbortError");
          }

          const completedRatio = (index + 1) / total;
          setProgress(Math.round(completedRatio * 100));
        }

        setProgress(100);
        setStatus("ready");
      } catch (err) {
        // Ignore silent unmounts unless triggered by our safety timeout.
        if (signal.aborted && !didTimeout) {
          return;
        }

        const normalizedError = didTimeout
          ? new Error(
              "Initialization took longer than expected. Please try again."
            )
          : err instanceof Error
            ? err
            : new Error("Unable to initialize LAKZO. Please try again.");

        setError(normalizedError);
        setStatus("error");
      } finally {
        clearTimeout(timeoutHandle);
      }
    };

    void runInitialization();

    return () => {
      clearTimeout(timeoutHandle);
      controller.abort();
    };
  }, [autoStart, timeoutMs, runId]);

  return {
    status,
    progress,
    activeMessage,
    error,
    retry,
  };
}
