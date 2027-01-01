"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import type { EditorialCollectionItem } from "@/types/catalog";

export interface FashionCollectionSectionProps {
  collections: readonly EditorialCollectionItem[];
}

export function FashionCollectionSection({
  collections,
}: FashionCollectionSectionProps) {
  return (
    <section
      id="fashion-collection"
      aria-labelledby="fashion-collection-heading"
      className="w-full border-b border-[#E5E5E5] bg-[#FFFFFF]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-10 lg:py-16">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
              Seasonal Edit
            </p>
            <h2
              id="fashion-collection-heading"
              className="mt-2 text-2xl font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-3xl"
            >
              Fashion Collection
            </h2>
          </div>

          <Link
            href="/fashion"
            className="inline-flex items-center gap-2 border-b border-[#000000] pb-1 text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000] transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-[#000000]"
          >
            <span>View All</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {collections.map((collection) => (
            <article
              key={collection.id}
              className="group flex flex-col border border-[#E5E5E5] bg-[#FFFFFF] transition-colors duration-200 hover:border-[#000000]"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F5F5F5]">
                <Image
                  src={collection.imageSrc}
                  alt={collection.imageAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#666666]">
                    {collection.tag}
                  </p>
                  <h3 className="mt-1.5 text-base font-semibold uppercase tracking-[0.12em] text-[#000000]">
                    {collection.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#666666]">
                    {collection.subtitle}
                  </p>
                </div>

                <Link
                  href={`/${collection.category}`}
                  className="mt-5 inline-flex w-fit items-center gap-2 border-b border-[#000000] pb-0.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-[#000000]"
                >
                  <span>Explore Edit</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
