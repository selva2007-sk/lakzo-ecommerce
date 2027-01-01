"use client";

import { createContext, useContext, type ReactNode } from "react";
import { CATALOG_PRODUCTS } from "@/data/homepage";
import { useStorefrontState } from "@/hooks/useStorefrontState";

type StorefrontContextValue = ReturnType<typeof useStorefrontState>;

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

export function StorefrontProvider({ children }: { children: ReactNode }) {
  const storefront = useStorefrontState({
    initialProducts: CATALOG_PRODUCTS,
  });

  return (
    <StorefrontContext.Provider value={storefront}>
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront(): StorefrontContextValue {
  const ctx = useContext(StorefrontContext);
  if (!ctx) {
    throw new Error("useStorefront must be used within StorefrontProvider");
  }
  return ctx;
}
