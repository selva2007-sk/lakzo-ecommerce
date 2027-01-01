export type InitializationStatus = "loading" | "ready" | "error";

export interface InitializationTask {
  /** Unique identifier for the initialization task. */
  id: string;
  /** Optional status message shown while this task is active. */
  message?: string;
  /** Async work executed during app startup. Must respect the abort signal. */
  run: (signal: AbortSignal) => Promise<void>;
}

export interface LakzoLoadingScreenProps {
  /** Controls visibility of the loading overlay and triggers exit transition when false. */
  isVisible?: boolean;
  /** Determinate progress percentage from 0 to 100. Omit for smooth indeterminate progress. */
  progress?: number;
  /** Current initialization lifecycle state. */
  status?: InitializationStatus;
  /** Rotating loading messages displayed below the indicator. */
  messages?: readonly string[];
  /** Interval in milliseconds between rotating messages. Defaults to 2200ms. */
  messageIntervalMs?: number;
  /** Optional explicit message overriding the rotating message cycle. */
  currentMessage?: string;
  /** Error instance or message displayed when status is "error". */
  error?: Error | string | null;
  /** Callback invoked when the user triggers retry from the error state. */
  onRetry?: () => void;
  /** Callback invoked after the exit transition finishes. */
  onTransitionComplete?: () => void;
  /** Skips exit fade animation (used when restoring an already-initialized session). */
  skipExitAnimation?: boolean;
  /** Brand tagline displayed below the wordmark. */
  tagline?: string;
  /** Additional class names for the root container. */
  className?: string;
}
