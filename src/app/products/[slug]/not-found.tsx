import Link from "next/link";

export default function ProductNotFound() {
  return (
    <section className="flex min-h-[60vh] w-full flex-col items-center justify-center bg-[#FFFFFF] px-6 py-20 text-center text-[#000000]">
      <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
        Product Unavailable
      </p>
      <h1 className="mt-3 text-2xl font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-3xl">
        Product Not Found
      </h1>
      <p className="mt-3 max-w-md text-xs leading-relaxed text-[#666666] sm:text-sm">
        The piece you are looking for could not be found or is no longer listed
        in our catalog.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/fashion"
          className="border border-[#000000] bg-[#000000] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
        >
          Browse Fashion
        </Link>
        <Link
          href="/"
          className="border border-[#000000] bg-[#FFFFFF] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
        >
          Back to Home
        </Link>
      </div>
    </section>
  );
}
