import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_LOADING_MESSAGES,
  LakzoLoadingScreen,
} from "@/components/loading";

describe("LakzoLoadingScreen", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders the LAKZO wordmark, tagline, progress indicator, and initial loading message", () => {
    render(<LakzoLoadingScreen />);

    expect(screen.getByRole("heading", { name: "LAKZO" })).toBeInTheDocument();
    expect(screen.getByText("STYLE YOUR WORLD.")).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
    expect(screen.getByText(DEFAULT_LOADING_MESSAGES[0])).toBeInTheDocument();

    const statusRegion = screen.getByRole("status", { name: "Loading LAKZO" });
    expect(statusRegion).toHaveAttribute("aria-busy", "true");
    expect(statusRegion.className).toContain("bg-[#FFFFFF]");
    expect(statusRegion.className).toContain("overflow-x-hidden");
    expect(statusRegion.className).toContain("min-h-dvh");
  });

  it("cycles smoothly through loading messages and stops on the final message", async () => {
    render(<LakzoLoadingScreen messageIntervalMs={1000} />);

    expect(screen.getByText("Preparing your experience...")).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(
      screen.getByText("Discovering the latest styles...")
    ).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(
      screen.getByText("Loading fashion and beauty...")
    ).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText("Almost ready...")).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(2500);
    });
    expect(screen.getByText("Almost ready...")).toBeInTheDocument();
  });

  it("renders determinate clamped progress values and supports indeterminate mode", () => {
    const { rerender } = render(<LakzoLoadingScreen progress={42.6} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "43"
    );

    rerender(<LakzoLoadingScreen progress={140} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "100"
    );

    rerender(<LakzoLoadingScreen progress={-15} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "0"
    );

    rerender(<LakzoLoadingScreen />);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute(
      "aria-valuenow"
    );
  });

  it("renders an accessible error state and invokes onRetry", () => {
    const onRetry = vi.fn();

    render(
      <LakzoLoadingScreen
        status="error"
        error={new Error("Network unavailable.")}
        onRetry={onRetry}
      />
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("Unable to continue")).toBeInTheDocument();
    expect(screen.getByText("Network unavailable.")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("respects explicit currentMessage override", () => {
    render(<LakzoLoadingScreen currentMessage="Syncing boutique catalog..." />);

    expect(screen.getByText("Syncing boutique catalog...")).toBeInTheDocument();
  });
});
