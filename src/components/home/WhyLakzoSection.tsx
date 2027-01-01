import {
  RefreshIcon,
  ShieldCheckIcon,
  StoreIcon,
  TruckIcon,
} from "@/components/ui/Icons";
import type { TrustPillar } from "@/types/catalog";

export interface WhyLakzoSectionProps {
  pillars: readonly TrustPillar[];
}

function renderPillarIcon(icon: TrustPillar["icon"]) {
  switch (icon) {
    case "sellers":
      return <StoreIcon className="h-5 w-5 text-[#000000]" />;
    case "payments":
      return <ShieldCheckIcon className="h-5 w-5 text-[#000000]" />;
    case "returns":
      return <RefreshIcon className="h-5 w-5 text-[#000000]" />;
    case "delivery":
      return <TruckIcon className="h-5 w-5 text-[#000000]" />;
  }
}

export function WhyLakzoSection({ pillars }: WhyLakzoSectionProps) {
  return (
    <section
      id="why-lakzo"
      aria-labelledby="why-lakzo-heading"
      className="w-full border-b border-[#E5E5E5] bg-[#FFFFFF]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
        <div className="max-w-xl">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
            The Marketplace Standard
          </p>
          <h2
            id="why-lakzo-heading"
            className="mt-2 text-2xl font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-3xl"
          >
            Why Shop With LAKZO
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((pillar) => (
            <div
              key={pillar.id}
              className="flex flex-col border border-[#E5E5E5] bg-[#FFFFFF] p-6"
            >
              <div className="flex h-10 w-10 items-center justify-center border border-[#E5E5E5] bg-[#FAFAFA]">
                {renderPillarIcon(pillar.icon)}
              </div>
              <h3 className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#000000]">
                {pillar.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#666666]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
