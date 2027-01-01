"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { CATALOG_PRODUCTS } from "@/data/products";
import { calculateCartTotals, isValidDemoCoupon } from "@/lib/cartTotals";
import { resolveVariantOptions } from "@/lib/pdpHelpers";
import type {
  AddToCartOptions,
  CartItem,
  CategorySlug,
  ProductItem,
} from "@/types/catalog";

export type ActiveDrawer = "cart" | "wishlist" | "account" | null;

export interface UseStorefrontStateOptions {
  initialProducts: readonly ProductItem[];
}

interface StoredShoppingEntry {
  id: string;
  productId: string;
  quantity: number;
  selectedVariant?: string;
  selectedColor?: string;
  sku?: string;
}

interface PersistedShoppingPayload {
  cart: readonly StoredShoppingEntry[];
  savedForLater: readonly StoredShoppingEntry[];
  wishlistIds: readonly string[];
  couponCode: string | null;
}

interface HydratedShoppingState {
  cartItems: readonly CartItem[];
  savedForLaterItems: readonly CartItem[];
  wishlistIds: readonly string[];
  couponCode: string | null;
}

export const LAKZO_SHOPPING_STORAGE_KEY = "lakzo_shopping_state_v1";

const EMPTY_HYDRATED_STATE: HydratedShoppingState = {
  cartItems: [],
  savedForLaterItems: [],
  wishlistIds: [],
  couponCode: null,
};

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedHydrated: HydratedShoppingState = EMPTY_HYDRATED_STATE;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emitShoppingChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function getMaxAvailableStock(
  product: ProductItem,
  selectedVariant?: string
): number {
  if (!product.inStock) {
    return 0;
  }
  const variantOptions = resolveVariantOptions(product);
  if (selectedVariant) {
    const matched = variantOptions.find((v) => v.label === selectedVariant);
    if (matched) {
      return Math.max(0, matched.stock);
    }
  }
  if (variantOptions.length > 0) {
    const firstInStock = variantOptions.find((v) => v.stock > 0);
    if (firstInStock) {
      return firstInStock.stock;
    }
  }
  return product.stockCount ?? 8;
}

function buildCartItemId(
  productId: string,
  selectedVariant?: string,
  selectedColor?: string
): string {
  return [productId, selectedVariant ?? "", selectedColor ?? ""].join("::");
}

function hydrateEntries(
  entries: unknown,
  productMap: Map<string, ProductItem>
): CartItem[] {
  if (!Array.isArray(entries)) {
    return [];
  }

  const seenIds = new Set<string>();
  const hydrated: CartItem[] = [];

  for (const rawEntry of entries) {
    if (!rawEntry || typeof rawEntry !== "object") continue;
    const entry = rawEntry as Partial<StoredShoppingEntry>;
    if (typeof entry.productId !== "string") continue;

    const product = productMap.get(entry.productId);
    if (!product || !product.inStock) continue;

    const selectedVariant =
      typeof entry.selectedVariant === "string"
        ? entry.selectedVariant
        : undefined;
    const selectedColor =
      typeof entry.selectedColor === "string" ? entry.selectedColor : undefined;

    const maxStock = getMaxAvailableStock(product, selectedVariant);
    if (maxStock <= 0) continue;

    const itemId = buildCartItemId(product.id, selectedVariant, selectedColor);
    if (seenIds.has(itemId)) continue;
    seenIds.add(itemId);

    const rawQty =
      typeof entry.quantity === "number" && Number.isFinite(entry.quantity)
        ? Math.floor(entry.quantity)
        : 1;
    const clampedQty = Math.min(maxStock, Math.max(1, rawQty));

    hydrated.push({
      id: itemId,
      product,
      quantity: clampedQty,
      selectedVariant,
      selectedColor,
      sku: typeof entry.sku === "string" ? entry.sku : product.sku,
    });
  }

  return hydrated;
}

const DEFAULT_PRODUCT_MAP = new Map<string, ProductItem>(
  CATALOG_PRODUCTS.map((p) => [p.id, p])
);

function getServerSnapshot(): HydratedShoppingState {
  return EMPTY_HYDRATED_STATE;
}

function getClientSnapshot(): HydratedShoppingState {
  if (typeof window === "undefined") {
    return EMPTY_HYDRATED_STATE;
  }

  try {
    const raw = window.localStorage.getItem(LAKZO_SHOPPING_STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedHydrated = EMPTY_HYDRATED_STATE;
      return EMPTY_HYDRATED_STATE;
    }

    if (raw === cachedRaw) {
      return cachedHydrated;
    }

    const parsed = JSON.parse(raw) as Partial<PersistedShoppingPayload>;
    const cartItems = hydrateEntries(parsed.cart, DEFAULT_PRODUCT_MAP);
    const savedForLaterItems = hydrateEntries(
      parsed.savedForLater,
      DEFAULT_PRODUCT_MAP
    );

    const wishlistIds = Array.isArray(parsed.wishlistIds)
      ? Array.from(
          new Set(
            parsed.wishlistIds.filter(
              (id): id is string =>
                typeof id === "string" && DEFAULT_PRODUCT_MAP.has(id)
            )
          )
        )
      : [];

    const couponCode =
      typeof parsed.couponCode === "string" &&
      isValidDemoCoupon(parsed.couponCode)
        ? parsed.couponCode.trim().toUpperCase()
        : null;

    cachedRaw = raw;
    cachedHydrated = {
      cartItems,
      savedForLaterItems,
      wishlistIds,
      couponCode,
    };
    return cachedHydrated;
  } catch {
    cachedRaw = null;
    cachedHydrated = EMPTY_HYDRATED_STATE;
    return EMPTY_HYDRATED_STATE;
  }
}

function toStoredEntries(items: readonly CartItem[]): StoredShoppingEntry[] {
  return items.map((item) => ({
    id: item.id,
    productId: item.product.id,
    quantity: item.quantity,
    selectedVariant: item.selectedVariant,
    selectedColor: item.selectedColor,
    sku: item.sku,
  }));
}

function writeShoppingState(next: HydratedShoppingState): void {
  if (typeof window === "undefined") {
    return;
  }

  const payload: PersistedShoppingPayload = {
    cart: toStoredEntries(next.cartItems),
    savedForLater: toStoredEntries(next.savedForLaterItems),
    wishlistIds: next.wishlistIds,
    couponCode: next.couponCode,
  };

  const serialized = JSON.stringify(payload);
  cachedRaw = serialized;
  cachedHydrated = next;

  try {
    window.localStorage.setItem(LAKZO_SHOPPING_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage failures cleanly.
  }

  emitShoppingChange();
}

export function useStorefrontState({
  initialProducts,
}: UseStorefrontStateOptions) {
  const [products] = useState<readonly ProductItem[]>(initialProducts);
  const [activeCategory, setActiveCategory] = useState<CategorySlug>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>(null);
  const [isCatalogLoading, setIsCatalogLoading] = useState<boolean>(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const shopping = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "all" ||
        product.category === activeCategory ||
        product.tags.includes(activeCategory);

      if (!matchesCategory) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.sellerName.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [products, activeCategory, searchQuery]);

  const wishlistProducts = useMemo(
    () => products.filter((product) => shopping.wishlistIds.includes(product.id)),
    [products, shopping.wishlistIds]
  );

  const toggleWishlist = useCallback((productId: string) => {
    const current = getClientSnapshot();
    const exists = current.wishlistIds.includes(productId);
    const nextWishlist = exists
      ? current.wishlistIds.filter((id) => id !== productId)
      : [...current.wishlistIds, productId];

    writeShoppingState({
      ...current,
      wishlistIds: nextWishlist,
    });
  }, []);

  const removeFromWishlist = useCallback((productId: string) => {
    const current = getClientSnapshot();
    writeShoppingState({
      ...current,
      wishlistIds: current.wishlistIds.filter((id) => id !== productId),
    });
  }, []);

  const addToCart = useCallback(
    (product: ProductItem, options: AddToCartOptions = {}) => {
      const maxStock = getMaxAvailableStock(product, options.selectedVariant);
      if (maxStock <= 0) {
        return;
      }

      const quantityToAdd = Math.max(1, options.quantity ?? 1);
      const itemId = buildCartItemId(
        product.id,
        options.selectedVariant,
        options.selectedColor
      );

      const current = getClientSnapshot();
      const existing = current.cartItems.find((item) => item.id === itemId);

      const nextCart = existing
        ? current.cartItems.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  quantity: Math.min(maxStock, item.quantity + quantityToAdd),
                }
              : item
          )
        : [
            ...current.cartItems,
            {
              id: itemId,
              product,
              quantity: Math.min(maxStock, quantityToAdd),
              selectedVariant: options.selectedVariant,
              selectedColor: options.selectedColor,
              sku: options.sku ?? product.sku,
            },
          ];

      writeShoppingState({
        ...current,
        cartItems: nextCart,
      });
    },
    []
  );

  const updateCartQuantity = useCallback(
    (itemIdOrProductId: string, delta: number) => {
      const current = getClientSnapshot();
      const nextCart = current.cartItems
        .map((item) => {
          if (
            item.id !== itemIdOrProductId &&
            item.product.id !== itemIdOrProductId
          ) {
            return item;
          }
          const maxStock = getMaxAvailableStock(
            item.product,
            item.selectedVariant
          );
          const nextQty = Math.min(maxStock, item.quantity + delta);
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0);

      writeShoppingState({
        ...current,
        cartItems: nextCart,
      });
    },
    []
  );

  const removeFromCart = useCallback((itemIdOrProductId: string) => {
    const current = getClientSnapshot();
    writeShoppingState({
      ...current,
      cartItems: current.cartItems.filter(
        (item) =>
          item.id !== itemIdOrProductId &&
          item.product.id !== itemIdOrProductId
      ),
    });
  }, []);

  const saveForLater = useCallback((itemId: string) => {
    const current = getClientSnapshot();
    const target = current.cartItems.find((item) => item.id === itemId);
    if (!target) return;

    const alreadySaved = current.savedForLaterItems.some(
      (item) => item.id === target.id
    );
    const nextSaved = alreadySaved
      ? current.savedForLaterItems
      : [target, ...current.savedForLaterItems];

    writeShoppingState({
      ...current,
      cartItems: current.cartItems.filter((item) => item.id !== itemId),
      savedForLaterItems: nextSaved,
    });
  }, []);

  const restoreSavedItem = useCallback((itemId: string) => {
    const current = getClientSnapshot();
    const target = current.savedForLaterItems.find((item) => item.id === itemId);
    if (!target) return;

    const maxStock = getMaxAvailableStock(
      target.product,
      target.selectedVariant
    );
    const existingInCart = current.cartItems.find(
      (item) => item.id === target.id
    );

    const nextCart = existingInCart
      ? current.cartItems.map((item) =>
          item.id === target.id
            ? {
                ...item,
                quantity: Math.min(maxStock, item.quantity + target.quantity),
              }
            : item
        )
      : maxStock > 0
        ? [
            ...current.cartItems,
            { ...target, quantity: Math.min(maxStock, target.quantity) },
          ]
        : [...current.cartItems];

    writeShoppingState({
      ...current,
      cartItems: nextCart,
      savedForLaterItems: current.savedForLaterItems.filter(
        (item) => item.id !== itemId
      ),
    });
  }, []);

  const removeSavedItem = useCallback((itemId: string) => {
    const current = getClientSnapshot();
    writeShoppingState({
      ...current,
      savedForLaterItems: current.savedForLaterItems.filter(
        (item) => item.id !== itemId
      ),
    });
  }, []);

  const moveCartItemToWishlist = useCallback((itemId: string) => {
    const current = getClientSnapshot();
    const target = current.cartItems.find((item) => item.id === itemId);
    if (!target) return;

    const nextWishlist = current.wishlistIds.includes(target.product.id)
      ? current.wishlistIds
      : [...current.wishlistIds, target.product.id];

    writeShoppingState({
      ...current,
      cartItems: current.cartItems.filter((item) => item.id !== itemId),
      wishlistIds: nextWishlist,
    });
  }, []);

  const applyDemoCoupon = useCallback((code: string | null) => {
    const current = getClientSnapshot();
    writeShoppingState({
      ...current,
      couponCode: code ? code.trim().toUpperCase() : null,
    });
  }, []);

  const clearCart = useCallback(() => {
    const current = getClientSnapshot();
    writeShoppingState({
      ...current,
      cartItems: [],
      couponCode: null,
    });
  }, []);

  const clearFilters = useCallback(() => {
    setActiveCategory("all");
    setSearchQuery("");
  }, []);

  const retryCatalog = useCallback(() => {
    setCatalogError(null);
    setIsCatalogLoading(false);
  }, []);

  const cartTotals = useMemo(
    () => calculateCartTotals(shopping.cartItems, shopping.couponCode),
    [shopping.cartItems, shopping.couponCode]
  );

  return {
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    filteredProducts,
    wishlistIds: shopping.wishlistIds,
    wishlistProducts,
    toggleWishlist,
    removeFromWishlist,
    cartItems: shopping.cartItems,
    savedForLaterItems: shopping.savedForLaterItems,
    totalCartCount: cartTotals.itemCount,
    cartSubtotalInr: cartTotals.sellingSubtotalInr,
    cartTotals,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    saveForLater,
    restoreSavedItem,
    removeSavedItem,
    moveCartItemToWishlist,
    applyDemoCoupon,
    clearCart,
    activeDrawer,
    setActiveDrawer,
    clearFilters,
    isCatalogLoading,
    setIsCatalogLoading,
    catalogError,
    setCatalogError,
    retryCatalog,
  };
}
