import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useAppInitialization } from "@/hooks/useAppInitialization";
import type { InitializationTask } from "@/types/loading";

describe("useAppInitialization", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("completes immediately when tasks resolve without artificial delays", async () => {
    const tasks: InitializationTask[] = [
      {
        id: "step-1",
        message: "Preparing your experience...",
        run: async () => Promise.resolve(),
      },
      {
        id: "step-2",
        message: "Almost ready...",
        run: async () => Promise.resolve(),
      },
    ];

    const { result } = renderHook(() => useAppInitialization({ tasks }));

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(result.current.status).toBe("ready");
    expect(result.current.progress).toBe(100);
    expect(result.current.error).toBeNull();
  });

  it("handles initialization failures gracefully and supports retry", async () => {
    let shouldFail = true;
    const tasks: InitializationTask[] = [
      {
        id: "bootstrap",
        run: async () => {
          if (shouldFail) {
            throw new Error("Bootstrap failed");
          }
        },
      },
    ];

    const { result } = renderHook(() => useAppInitialization({ tasks }));

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error?.message).toBe("Bootstrap failed");

    shouldFail = false;
    act(() => {
      result.current.retry();
    });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.status).toBe("ready");
    expect(result.current.progress).toBe(100);
    expect(result.current.error).toBeNull();
  });

  it("prevents an infinite loading screen by aborting after timeoutMs", async () => {
    const hangingTasks: InitializationTask[] = [
      {
        id: "hanging",
        run: (signal) =>
          new Promise<void>((_resolve, reject) => {
            signal.addEventListener("abort", () => {
              reject(new DOMException("Aborted", "AbortError"));
            });
          }),
      },
    ];

    const { result } = renderHook(() =>
      useAppInitialization({ tasks: hangingTasks, timeoutMs: 5000 })
    );

    expect(result.current.status).toBe("loading");

    await act(async () => {
      vi.advanceTimersByTime(5000);
      await Promise.resolve();
    });

    expect(result.current.status).toBe("error");
    expect(result.current.error?.message).toContain("longer than expected");
  });
});
