import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  LAKZO_SESSION_LOADING_KEY,
  LakzoAppGate,
} from "@/components/LakzoAppGate";

describe("LakzoAppGate", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    window.sessionStorage.clear();
  });

  it("shows the loading screen for 3000ms on first session visit and then reveals content", async () => {
    render(
      <LakzoAppGate>
        <main>
          <h1>Homepage Content</h1>
        </main>
      </LakzoAppGate>
    );

    const status = screen.getByRole("status", { name: "Loading LAKZO" });
    expect(status).toBeInTheDocument();
    expect(screen.getByText("STYLE YOUR WORLD.")).toBeInTheDocument();
    expect(
      window.sessionStorage.getItem(LAKZO_SESSION_LOADING_KEY)
    ).toBeNull();

    await act(async () => {
      vi.advanceTimersByTime(2999);
    });
    expect(
      screen.getByRole("status", { name: "Loading LAKZO" })
    ).toBeInTheDocument();
    expect(
      window.sessionStorage.getItem(LAKZO_SESSION_LOADING_KEY)
    ).toBeNull();

    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(window.sessionStorage.getItem(LAKZO_SESSION_LOADING_KEY)).toBe(
      "true"
    );
    expect(screen.getByText("Homepage Content")).toBeVisible();
  });

  it("skips the 3-second loading screen when sessionStorage already marks completion", () => {
    window.sessionStorage.setItem(LAKZO_SESSION_LOADING_KEY, "true");

    render(
      <LakzoAppGate>
        <main>
          <h1>Refreshed Page</h1>
        </main>
      </LakzoAppGate>
    );

    expect(
      screen.queryByRole("status", { name: "Loading LAKZO" })
    ).not.toBeInTheDocument();
    expect(screen.getByText("Refreshed Page")).toBeVisible();
  });

  it("does not replay the loading screen across simulated route changes in the same session", async () => {
    const { rerender } = render(
      <LakzoAppGate>
        <main>Home Route</main>
      </LakzoAppGate>
    );

    await act(async () => {
      vi.advanceTimersByTime(3000);
    });

    rerender(
      <LakzoAppGate>
        <main>Fashion Route</main>
      </LakzoAppGate>
    );

    expect(screen.getByText("Fashion Route")).toBeVisible();
    expect(window.sessionStorage.getItem(LAKZO_SESSION_LOADING_KEY)).toBe(
      "true"
    );
  });

  it("cleans up pending timers when unmounted before 3000ms", async () => {
    const { unmount } = render(
      <LakzoAppGate>
        <main>Initial Route</main>
      </LakzoAppGate>
    );

    unmount();

    await act(async () => {
      vi.advanceTimersByTime(3000);
    });

    expect(
      window.sessionStorage.getItem(LAKZO_SESSION_LOADING_KEY)
    ).toBeNull();
  });
});
