export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading featured products"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col border border-[#E5E5E5] bg-[#FFFFFF]"
        >
          <div className="aspect-[3/4] w-full animate-pulse bg-[#F2F2F2]" />
          <div className="p-4">
            <div className="h-2.5 w-20 bg-[#EAEAEA]" />
            <div className="mt-2.5 h-4 w-3/4 bg-[#EAEAEA]" />
            <div className="mt-3 h-3.5 w-1/3 bg-[#EAEAEA]" />
            <div className="mt-4 h-9 w-full bg-[#EAEAEA]" />
          </div>
        </div>
      ))}
    </div>
  );
}
