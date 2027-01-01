"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import type { CategoryCardItem, CategorySlug } from "@/types/catalog";

export interface CategorySectionProps {
  categories: readonly CategoryCardItem[];
  activeCategory: CategorySlug;
  onSelectCategory: (category: CategorySlug) => void;
}

export function CategorySection({
  categories,
  activeCategory,
  onSelectCategory,
}: CategorySectionProps) {
  return (
    <section
      id="categories"
      aria-labelledby="categories-heading"
      className="w-full border-b border-[#E5E5E5] bg-[#FFFFFF]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
              Explore By Department
            </p>
            <h2
              id="categories-heading"
              className="mt-2 text-2xl font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-3xl"
            >
              Shop by Category
            </h2>
          </div>

          {activeCategory !== "all" ? (
            <button
              type="button"
              suppressHydrationWarning
              onClick={() => onSelectCategory("all")}
              className="cursor-pointer border-b border-[#000000] pb-0.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-opacity hover:opacity-70"
            >
              Show All Categories
            </button>
          ) : null}
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
          {categories.map((category) => {
            const isSelected = activeCategory === category.slug;
            return (
              <Link
                key={category.id}
                href={category.href}
                onClick={() => onSelectCategory(category.slug)}
                aria-current={isSelected ? "true" : undefined}
                className={`group flex flex-col border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] ${
                  isSelected
                    ? "border-[#000000] bg-[#FAFAFA]"
                    : "border-[#E5E5E5] bg-[#FFFFFF] hover:border-[#000000]"
                }`}
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#F5F5F5]">
                  <Image
                    src={category.imageSrc}
                    alt={category.imageAlt}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 px-3.5 py-3.5">
                  <div className="min-w-0">
                    <h3 className="truncate text-xs font-semibold uppercase tracking-[0.16em] text-[#000000]">
                      {category.name}
                    </h3>
                    <p className="mt-0.5 truncate text-[11px] text-[#666666]">
                      {category.subtitle}
                    </p>
                  </div>
                  <ArrowRightIcon className="h-3.5 w-3.5 shrink-0 text-[#000000] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
