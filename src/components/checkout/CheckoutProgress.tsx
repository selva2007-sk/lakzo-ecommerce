"use client";

export type CheckoutStepNumber = 1 | 2 | 3 | 4 | 5;

const CHECKOUT_STEPS: readonly { step: CheckoutStepNumber; label: string }[] = [
  { step: 1, label: "Delivery Address" },
  { step: 2, label: "Delivery Options" },
  { step: 3, label: "Payment Method" },
  { step: 4, label: "Order Review" },
  { step: 5, label: "Order Confirmation" },
];

export interface CheckoutProgressProps {
  currentStep: CheckoutStepNumber;
  onSelectStep?: (step: 1 | 2 | 3 | 4) => void;
}

export function CheckoutProgress({
  currentStep,
  onSelectStep,
}: CheckoutProgressProps) {
  return (
    <nav aria-label="Checkout progress" className="w-full">
      <ol className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {CHECKOUT_STEPS.map(({ step, label }) => {
          const isCurrent = step === currentStep;
          const isCompleted = step < currentStep;
          const canNavigate =
            Boolean(onSelectStep) && step <= 4 && step < currentStep;

          return (
            <li key={step} className="min-w-0">
              {canNavigate && onSelectStep ? (
                <button
                  type="button"
                  onClick={() => onSelectStep(step as 1 | 2 | 3 | 4)}
                  className="flex w-full cursor-pointer flex-col border border-[#000000] bg-[#FAFAFA] px-3 py-2.5 text-left transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
                >
                  <span className="text-[9px] font-medium uppercase tracking-[0.18em] opacity-75">
                    Step {step} · Done
                  </span>
                  <span className="mt-0.5 truncate text-[11px] font-semibold uppercase tracking-[0.12em]">
                    {label}
                  </span>
                </button>
              ) : (
                <div
                  aria-current={isCurrent ? "step" : undefined}
                  className={`flex flex-col border px-3 py-2.5 ${
                    isCurrent
                      ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                      : isCompleted
                        ? "border-[#000000] bg-[#FAFAFA] text-[#000000]"
                        : "border-[#E5E5E5] bg-[#FFFFFF] text-[#666666]"
                  }`}
                >
                  <span className="text-[9px] font-medium uppercase tracking-[0.18em]">
                    Step {step}
                    {isCompleted ? " · Done" : ""}
                  </span>
                  <span className="mt-0.5 truncate text-[11px] font-semibold uppercase tracking-[0.12em]">
                    {label}
                  </span>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
