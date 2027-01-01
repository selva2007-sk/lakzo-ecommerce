"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
} from "@/components/ui/Icons";
import type { ProductGalleryImage } from "@/types/catalog";

export interface ProductImageGalleryProps {
  images: readonly ProductGalleryImage[];
  productName: string;
  discountPercent: number | null;
}

export function ProductImageGallery({
  images,
  productName,
  discountPercent,
}: ProductImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState<readonly string[]>([]);

  const safeImages: readonly ProductGalleryImage[] =
    images.length > 0
      ? images
      : [{ src: "", alt: productName, caption: "Product View" }];

  const activeIndex = Math.min(selectedIndex, safeImages.length - 1);
  const activeImage = safeImages[activeIndex];
  const hasFailed = !activeImage.src || failedSrcs.includes(activeImage.src);

  useEffect(() => {
    if (!isLightboxOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsLightboxOpen(false);
      } else if (event.key === "ArrowRight" && safeImages.length > 1) {
        setSelectedIndex((prev) => (prev + 1) % safeImages.length);
      } else if (event.key === "ArrowLeft" && safeImages.length > 1) {
        setSelectedIndex(
          (prev) => (prev - 1 + safeImages.length) % safeImages.length
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLightboxOpen, safeImages.length]);

  const markImageFailed = (src: string) => {
    if (!src) return;
    setFailedSrcs((prev) => (prev.includes(src) ? prev : [...prev, src]));
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Main Image Frame */}
      <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#E5E5E5] bg-[#F5F5F5]">
        {hasFailed ? (
          <div className="flex h-full w-full flex-col items-center justify-center bg-[#FAFAFA] px-6 text-center">
            <span className="text-sm font-bold uppercase tracking-[0.28em] text-[#000000]">
              LAKZO
            </span>
            <span className="mt-2 text-xs text-[#666666]">
              Image preview unavailable
            </span>
          </div>
        ) : (
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setIsZoomed((prev) => !prev)}
            aria-label={
              isZoomed
                ? `Reset zoom on ${activeImage.alt}`
                : `Zoom in on ${activeImage.alt}`
            }
            className="relative block h-full w-full cursor-zoom-in overflow-hidden focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#000000]"
            style={isZoomed ? { cursor: "zoom-out" } : undefined}
          >
            <Image
              src={activeImage.src}
              alt={activeImage.alt}
              fill
              preload
              sizes="(max-width: 1024px) 100vw, 50vw"
              onError={() => markImageFailed(activeImage.src)}
              className={`object-cover object-center transition-transform duration-300 ease-out motion-reduce:transition-none ${
                isZoomed ? "scale-150" : "scale-100"
              }`}
            />
          </button>
        )}

        {discountPercent ? (
          <span className="pointer-events-none absolute top-4 left-4 bg-[#000000] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF]">
            {discountPercent}% OFF
          </span>
        ) : null}

        {!hasFailed ? (
          <button
            type="button"
            suppressHydrationWarning
            onClick={() => setIsLightboxOpen(true)}
            aria-label={`Enlarge preview of ${productName}`}
            className="absolute right-3 bottom-3 cursor-pointer border border-[#000000] bg-[#FFFFFF]/95 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-[#000000]"
          >
            Enlarge
          </button>
        ) : null}
      </div>

      {/* Thumbnails */}
      {safeImages.length > 1 ? (
        <div
          role="group"
          aria-label="Product image thumbnails"
          className="grid grid-cols-4 gap-3 sm:grid-cols-5"
        >
          {safeImages.map((image, idx) => {
            const isSelected = idx === activeIndex;
            const thumbFailed =
              !image.src || failedSrcs.includes(image.src);

            return (
              <button
                key={`${image.src}-${idx}`}
                type="button"
                suppressHydrationWarning
                onClick={() => {
                  setSelectedIndex(idx);
                  setIsZoomed(false);
                }}
                aria-label={`View image ${idx + 1}: ${image.caption ?? image.alt}`}
                aria-pressed={isSelected}
                className={`relative aspect-[3/4] w-full cursor-pointer overflow-hidden border bg-[#F5F5F5] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] ${
                  isSelected
                    ? "border-[#000000]"
                    : "border-[#E5E5E5] opacity-75 hover:border-[#000000] hover:opacity-100"
                }`}
              >
                {thumbFailed ? (
                  <span className="flex h-full w-full items-center justify-center text-[9px] uppercase tracking-[0.14em] text-[#666666]">
                    LAKZO
                  </span>
                ) : (
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="120px"
                    onError={() => markImageFailed(image.src)}
                    className="object-cover object-center"
                  />
                )}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Lightbox Modal */}
      {isLightboxOpen && !hasFailed ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/80 p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`Enlarged image preview of ${productName}`}
        >
          <div className="relative flex max-h-[90vh] w-full max-w-3xl flex-col border border-[#E5E5E5] bg-[#FFFFFF] p-4 sm:p-6">
            <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000]">
                {productName} — {activeImage.caption ?? `View ${activeIndex + 1}`}
              </p>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                aria-label="Close enlarged preview"
                className="flex h-8 w-8 cursor-pointer items-center justify-center text-[#000000] hover:opacity-70 focus-visible:outline-2 focus-visible:outline-[#000000]"
              >
                <CloseIcon />
              </button>
            </div>

            <div className="relative mt-4 aspect-[3/4] max-h-[70vh] w-full overflow-hidden bg-[#F5F5F5]">
              <Image
                src={activeImage.src}
                alt={activeImage.alt}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-contain object-center"
              />

              {safeImages.length > 1 ? (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex(
                        (prev) =>
                          (prev - 1 + safeImages.length) % safeImages.length
                      )
                    }
                    aria-label="Previous image"
                    className="absolute top-1/2 left-3 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center border border-[#000000] bg-[#FFFFFF] text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                  >
                    <ChevronLeftIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedIndex((prev) => (prev + 1) % safeImages.length)
                    }
                    aria-label="Next image"
                    className="absolute top-1/2 right-3 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center border border-[#000000] bg-[#FFFFFF] text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                  >
                    <ChevronRightIcon />
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
