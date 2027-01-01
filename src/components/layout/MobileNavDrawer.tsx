"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CloseIcon } from "@/components/ui/Icons";
import type { CategorySlug, NavItem } from "@/types/catalog";

export interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  navItems: readonly NavItem[];
  activeCategory: CategorySlug;
  onSelectCategory: (category: CategorySlug) => void;
  onOpenAccount: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  wishlistCount: number;
  cartCount: number;
}

export function MobileNavDrawer({
  isOpen,
  onClose,
  navItems,
  activeCategory,
  onSelectCategory,
  onOpenAccount,
  onOpenWishlist,
  onOpenCart,
  wishlistCount,
  cartCount,
}: MobileNavDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      <div
        className="fixed inset-0 bg-[#000000]/40"
        onClick={onClose}
        aria-hidden="true"
      />

      <nav className="relative z-10 flex h-full w-full max-w-xs flex-col justify-between overflow-y-auto bg-[#FFFFFF] px-6 py-6 text-[#000000]">
        <div>
          <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-4">
            <span className="text-base font-bold uppercase tracking-[0.28em] pl-[0.28em]">
              LAKZO
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#000000] focus-visible:outline-2 focus-visible:outline-[#000000]"
            >
              <CloseIcon />
            </button>
          </div>

          <ul className="mt-6 flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeCategory === item.category;
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => {
                      onSelectCategory(item.category);
                      onClose();
                    }}
                    className={`flex items-center justify-between py-3 text-xs uppercase tracking-[0.2em] transition-colors ${
                      isActive
                        ? "font-semibold text-[#000000]"
                        : "font-normal text-[#666666] hover:text-[#000000]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive ? (
                      <span className="h-1.5 w-1.5 bg-[#000000]" aria-hidden="true" />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-[#E5E5E5] pt-6">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAccount();
            }}
            className="flex w-full cursor-pointer items-center justify-between py-2.5 text-left text-xs uppercase tracking-[0.18em] text-[#000000]"
          >
            <span>Account</span>
            <span className="text-[#666666]">Guest</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenWishlist();
            }}
            className="flex w-full cursor-pointer items-center justify-between py-2.5 text-left text-xs uppercase tracking-[0.18em] text-[#000000]"
          >
            <span>Wishlist</span>
            <span className="text-[#666666]">{wishlistCount}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCart();
            }}
            className="flex w-full cursor-pointer items-center justify-between py-2.5 text-left text-xs uppercase tracking-[0.18em] text-[#000000]"
          >
            <span>Shopping Bag</span>
            <span className="text-[#666666]">{cartCount}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
