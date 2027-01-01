import Link from "next/link";
import type { ReactNode } from "react";

export interface AuthShellProps {
  heading: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthShell({ heading, subtitle, children }: AuthShellProps) {
  return (
    <section
      aria-labelledby="auth-page-heading"
      className="flex min-h-[70vh] w-full flex-col items-center justify-center bg-[#FFFFFF] px-4 py-12 text-[#000000] sm:px-6 lg:py-16"
    >
      <div className="w-full max-w-md border border-[#E5E5E5] bg-[#FFFFFF] p-6 sm:p-10">
        <div className="text-center">
          <Link
            href="/"
            aria-label="LAKZO Home"
            className="inline-block text-xl font-bold uppercase tracking-[0.3em] pl-[0.3em] text-[#000000]"
          >
            LAKZO
          </Link>
          <p className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.34em] pl-[0.34em] text-[#666666]">
            STYLE YOUR WORLD.
          </p>

          <h1
            id="auth-page-heading"
            className="mt-7 text-xl font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-2xl"
          >
            {heading}
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#666666]">
            {subtitle}
          </p>
        </div>

        <p className="mt-5 border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-2 text-center text-[10px] uppercase tracking-[0.14em] text-[#666666]">
          Frontend Auth Demo · Backend Not Connected
        </p>

        <div className="mt-6">{children}</div>
      </div>
    </section>
  );
}
