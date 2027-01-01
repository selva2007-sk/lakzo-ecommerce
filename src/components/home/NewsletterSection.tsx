"use client";

import { useState, type FormEvent } from "react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();

    if (!trimmed) {
      setErrorMessage("Please enter your email address.");
      setSubmittedEmail(null);
      return;
    }

    if (!EMAIL_PATTERN.test(trimmed)) {
      setErrorMessage("Please enter a valid email address.");
      setSubmittedEmail(null);
      return;
    }

    setErrorMessage(null);
    setSubmittedEmail(trimmed);
    setEmail("");
  };

  return (
    <section
      id="newsletter"
      aria-labelledby="newsletter-heading"
      className="w-full bg-[#FAFAFA]"
    >
      <div className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6 lg:py-16">
        <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
          Journal &amp; Early Access
        </p>
        <h2
          id="newsletter-heading"
          className="mt-2 text-2xl font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-3xl"
        >
          Stay in the Know
        </h2>
        <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-[#666666] sm:text-sm">
          Receive updates on new fashion arrivals, beauty launches, and curated
          edits from LAKZO.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
        >
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            suppressHydrationWarning
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errorMessage) {
                setErrorMessage(null);
              }
            }}
            placeholder="Enter your email address"
            aria-invalid={Boolean(errorMessage)}
            aria-describedby={
              errorMessage ? "newsletter-error" : undefined
            }
            className="min-w-0 flex-1 border border-[#000000] bg-[#FFFFFF] px-4 py-3 text-xs text-[#000000] placeholder:text-[#666666] focus:outline-2 focus:outline-offset-2 focus:outline-[#000000]"
          />
          <button
            type="submit"
            suppressHydrationWarning
            className="cursor-pointer border border-[#000000] bg-[#000000] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors duration-200 hover:bg-[#FFFFFF] hover:text-[#000000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000]"
          >
            Subscribe
          </button>
        </form>

        {errorMessage ? (
          <p
            id="newsletter-error"
            role="alert"
            className="mt-3 text-xs text-[#000000]"
          >
            {errorMessage}
          </p>
        ) : null}

        {submittedEmail ? (
          <p
            role="status"
            className="mt-3 text-xs text-[#000000]"
          >
            Thank you. <span className="font-medium">{submittedEmail}</span> has
            been added to our mailing list preview.
          </p>
        ) : null}
      </div>
    </section>
  );
}
