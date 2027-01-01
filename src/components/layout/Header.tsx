"use client";

import Link from "next/link";
import {
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  ShoppingBagIcon,
  UserIcon,
} from "@/components/ui/Icons";
import type { CategorySlug, NavItem } from "@/types/catalog";

export interface HeaderProps {
  navItems: readonly NavItem[];
  activeCategory: CategorySlug;
  onSelectCategory: (category: CategorySlug) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  wishlistCount: number;
  cartCount: number;
  onOpenMobileMenu: () => void;
  onOpenAccount: () => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
}

export function Header({
  navItems,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  wishlistCount,
  cartCount,
  onOpenMobileMenu,
  onOpenAccount,
  onOpenWishlist,
  onOpenCart,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E5E5E5] bg-[#FFFFFF]/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-10">
        {/* Mobile Menu Trigger + Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            suppressHydrationWarning
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#000000] transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-[#000000] lg:hidden"
          >
            <MenuIcon />
          </button>

          <Link
            href="/"
            onClick={() => {
              onSelectCategory("all");
            }}
            aria-label="LAKZO Home"
            className="text-lg font-bold uppercase tracking-[0.3em] text-[#000000] sm:text-xl"
          >
            LAKZO
          </Link>
        </div>

        {/* Desktop Primary Navigation */}
        <nav aria-label="Primary navigation" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {navItems.map((item) => {
              const isActive = activeCategory === item.category;
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => onSelectCategory(item.category)}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative py-1 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                      isActive
                        ? "font-semibold text-[#000000]"
                        : "font-medium text-[#666666] hover:text-[#000000]"
                    }`}
                  >
                    {item.label}
                    {isActive ? (
                      <span
                        className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#000000]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Search + Account / Wishlist / Cart */}
        <div className="flex items-center gap-2 sm:gap-4">
          <form
            role="search"
            aria-label="Search LAKZO catalog"
            onSubmit={(e) => {
              e.preventDefault();
              const target = document.getElementById("featured-products");
              target?.scrollIntoView({ behavior: "smooth" });
            }}
            className="hidden items-center border-b border-[#D4D4D4] pb-1 focus-within:border-[#000000] md:flex md:w-52 lg:w-60"
          >
            <SearchIcon className="h-3.5 w-3.5 shrink-0 text-[#666666]" />
            <input
              type="search"
              suppressHydrationWarning
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search fashion & beauty"
              aria-label="Search fashion and beauty"
              className="w-full bg-transparent px-2 text-xs text-[#000000] placeholder:text-[#666666] focus:outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                suppressHydrationWarning
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="cursor-pointer text-[#666666] hover:text-[#000000]"
              >
                <CloseIcon className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </form>

          <button
            type="button"
            suppressHydrationWarning
            onClick={onOpenAccount}
            aria-label="Account"
            className="flex h-9 w-9 cursor-pointer items-center justify-center text-[#000000] transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-[#000000]"
          >
            <UserIcon />
          </button>

          <button
            type="button"
            suppressHydrationWarning
            onClick={onOpenWishlist}
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center text-[#000000] transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-[#000000]"
          >
            <HeartIcon filled={wishlistCount > 0} />
            {wishlistCount > 0 ? (
              <span className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center bg-[#000000] px-1 text-[9px] font-medium text-[#FFFFFF]">
                {wishlistCount}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            suppressHydrationWarning
            onClick={onOpenCart}
            aria-label={`Shopping bag (${cartCount} items)`}
            className="relative flex h-9 w-9 cursor-pointer items-center justify-center text-[#000000] transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-[#000000]"
          >
            <ShoppingBagIcon />
            {cartCount > 0 ? (
              <span className="absolute top-1 right-0.5 flex h-4 min-w-4 items-center justify-center bg-[#000000] px-1 text-[9px] font-medium text-[#FFFFFF]">
                {cartCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {/* Mobile Search Bar Row */}
      <div className="border-t border-[#F0F0F0] px-4 py-2 md:hidden">
        <form
          role="search"
          aria-label="Search LAKZO catalog mobile"
          onSubmit={(e) => {
            e.preventDefault();
            const target = document.getElementById("featured-products");
            target?.scrollIntoView({ behavior: "smooth" });
          }}
          className="flex items-center gap-2 border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1.5 focus-within:border-[#000000] focus-within:bg-[#FFFFFF]"
        >
          <SearchIcon className="h-3.5 w-3.5 shrink-0 text-[#666666]" />
          <input
            type="search"
            suppressHydrationWarning
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search fashion, beauty, brands..."
            aria-label="Search fashion, beauty, brands"
            className="w-full min-w-0 bg-transparent text-xs text-[#000000] placeholder:text-[#666666] focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear mobile search"
              className="cursor-pointer text-[#666666] hover:text-[#000000]"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </form>
      </div>
    </header>
  );
}
