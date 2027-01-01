"use client";

import { useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ANNOUNCEMENTS, PRIMARY_NAV_ITEMS } from "@/data/homepage";
import { useStorefront } from "@/context/StorefrontContext";
import type { CategorySlug } from "@/types/catalog";
import { AnnouncementBar } from "./AnnouncementBar";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MobileNavDrawer } from "./MobileNavDrawer";
import { StorefrontDrawers } from "./StorefrontDrawers";

function resolveCategoryFromPath(pathname: string): CategorySlug {
  switch (pathname) {
    case "/fashion":
      return "fashion";
    case "/beauty":
      return "beauty";
    case "/men":
      return "men";
    case "/women":
      return "women";
    case "/kids":
      return "kids";
    default:
      return "all";
  }
}

export function LakzoShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isSellerPortal = pathname.startsWith("/seller");

  const {
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    wishlistIds,
    wishlistProducts,
    toggleWishlist,
    cartItems,
    totalCartCount,
    cartSubtotalInr,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    activeDrawer,
    setActiveDrawer,
  } = useStorefront();

  if (isSellerPortal) {
    return <>{children}</>;
  }

  const routeCategory =
    pathname === "/" ? activeCategory : resolveCategoryFromPath(pathname);

  const handleSelectCategory = (category: CategorySlug) => {
    setActiveCategory(category);
    const targetPath = category === "all" ? "/" : `/${category}`;
    if (pathname !== targetPath) {
      router.push(targetPath);
    }
  };

  return (
    <div className="flex min-h-dvh w-full flex-col overflow-x-hidden bg-[#FFFFFF] text-[#000000]">
      <AnnouncementBar
        announcements={ANNOUNCEMENTS}
        onSelectCategory={handleSelectCategory}
      />

      <Header
        navItems={PRIMARY_NAV_ITEMS}
        activeCategory={routeCategory}
        onSelectCategory={handleSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        wishlistCount={wishlistIds.length}
        cartCount={totalCartCount}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
        onOpenAccount={() => setActiveDrawer("account")}
        onOpenWishlist={() => setActiveDrawer("wishlist")}
        onOpenCart={() => setActiveDrawer("cart")}
      />

      <main className="flex-1">{children}</main>

      <Footer />

      <MobileNavDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navItems={PRIMARY_NAV_ITEMS}
        activeCategory={routeCategory}
        onSelectCategory={handleSelectCategory}
        onOpenAccount={() => setActiveDrawer("account")}
        onOpenWishlist={() => setActiveDrawer("wishlist")}
        onOpenCart={() => setActiveDrawer("cart")}
        wishlistCount={wishlistIds.length}
        cartCount={totalCartCount}
      />

      <StorefrontDrawers
        activeDrawer={activeDrawer}
        onClose={() => setActiveDrawer(null)}
        cartItems={cartItems}
        cartSubtotalInr={cartSubtotalInr}
        onUpdateCartQuantity={updateCartQuantity}
        onRemoveFromCart={removeFromCart}
        wishlistProducts={wishlistProducts}
        onToggleWishlist={toggleWishlist}
        onAddToCart={addToCart}
      />
    </div>
  );
}
