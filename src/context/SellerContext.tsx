"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { DEFAULT_SELLER_STATE } from "@/data/seller";
import {
  computeProductTotalStock,
  type SellerProductInput,
} from "@/lib/sellerValidation";
import type {
  SellerAccountState,
  SellerCommissionConfig,
  SellerNotificationItem,
  SellerOnboardingStepData,
  SellerOrderStatus,
  SellerPayoutRecord,
  SellerProductApprovalStatus,
  SellerProductRecord,
  SellerReviewRecord,
  SellerSettingsState,
  SellerStoreProfile,
  SellerSubOrder,
  VerificationStatus,
} from "@/types/seller";

export const LAKZO_DEMO_SELLER_STORAGE_KEY = "lakzo_demo_seller_v1";

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedState: SellerAccountState = DEFAULT_SELLER_STATE;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emitSellerChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

function getServerSnapshot(): SellerAccountState {
  return DEFAULT_SELLER_STATE;
}

function getClientSnapshot(): SellerAccountState {
  if (typeof window === "undefined") {
    return DEFAULT_SELLER_STATE;
  }

  try {
    const raw = window.localStorage.getItem(LAKZO_DEMO_SELLER_STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedState = DEFAULT_SELLER_STATE;
      return DEFAULT_SELLER_STATE;
    }

    if (raw === cachedRaw) {
      return cachedState;
    }

    const parsed = JSON.parse(raw) as Partial<SellerAccountState>;
    const normalized: SellerAccountState = {
      storeProfile: {
        ...DEFAULT_SELLER_STATE.storeProfile,
        ...parsed.storeProfile,
      },
      verificationStatus:
        parsed.verificationStatus ?? DEFAULT_SELLER_STATE.verificationStatus,
      verificationNote:
        parsed.verificationNote ?? DEFAULT_SELLER_STATE.verificationNote,
      onboardingStepData: {
        ...DEFAULT_SELLER_STATE.onboardingStepData,
        ...parsed.onboardingStepData,
      },
      products: Array.isArray(parsed.products)
        ? parsed.products
        : DEFAULT_SELLER_STATE.products,
      subOrders: Array.isArray(parsed.subOrders)
        ? parsed.subOrders
        : DEFAULT_SELLER_STATE.subOrders,
      payouts: Array.isArray(parsed.payouts)
        ? parsed.payouts
        : DEFAULT_SELLER_STATE.payouts,
      reviews: Array.isArray(parsed.reviews)
        ? parsed.reviews
        : DEFAULT_SELLER_STATE.reviews,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : DEFAULT_SELLER_STATE.notifications,
      commissionConfig: {
        ...DEFAULT_SELLER_STATE.commissionConfig,
        ...parsed.commissionConfig,
      },
      settings: {
        ...DEFAULT_SELLER_STATE.settings,
        ...parsed.settings,
        notifications: {
          ...DEFAULT_SELLER_STATE.settings.notifications,
          ...parsed.settings?.notifications,
        },
      },
    };

    cachedRaw = raw;
    cachedState = normalized;
    return cachedState;
  } catch {
    return DEFAULT_SELLER_STATE;
  }
}

function writeSellerState(nextState: SellerAccountState): void {
  if (typeof window === "undefined") {
    return;
  }

  const serialized = JSON.stringify(nextState);
  cachedRaw = serialized;
  cachedState = nextState;

  try {
    window.localStorage.setItem(LAKZO_DEMO_SELLER_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota / privacy mode restrictions cleanly.
  }

  emitSellerChange();
}

function todayFormatted(): string {
  return "20 Dec 2026";
}

export interface SellerContextValue {
  storeProfile: SellerStoreProfile;
  verificationStatus: VerificationStatus;
  verificationNote: string;
  onboardingStepData: SellerOnboardingStepData;
  products: readonly SellerProductRecord[];
  subOrders: readonly SellerSubOrder[];
  payouts: readonly SellerPayoutRecord[];
  reviews: readonly SellerReviewRecord[];
  notifications: readonly SellerNotificationItem[];
  commissionConfig: SellerCommissionConfig;
  settings: SellerSettingsState;
  updateOnboardingData: (
    nextData: SellerOnboardingStepData,
    nextStatus?: VerificationStatus,
    nextNote?: string
  ) => void;
  setVerificationStatus: (status: VerificationStatus, note?: string) => void;
  updateStoreProfile: (nextProfile: SellerStoreProfile) => void;
  addProduct: (input: SellerProductInput) => SellerProductRecord;
  updateProduct: (id: string, input: SellerProductInput) => void;
  deleteProduct: (id: string) => void;
  updateProductApprovalStatus: (
    id: string,
    status: SellerProductApprovalStatus
  ) => void;
  updateInventoryStock: (
    productId: string,
    variantId: string | null,
    nextStock: number
  ) => void;
  updateSubOrderStatus: (
    subOrderId: string,
    nextStatus: SellerOrderStatus,
    tracking?: { carrier?: string; number?: string }
  ) => void;
  updateCommissionConfig: (next: SellerCommissionConfig) => void;
  replyToReview: (reviewId: string, replyText: string) => void;
  updateSettings: (next: SellerSettingsState) => void;
  markNotificationRead: (id: string) => void;
  resetDemoState: () => void;
}

const SellerContext = createContext<SellerContextValue | null>(null);

export function SellerProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const updateOnboardingData = useCallback(
    (
      nextData: SellerOnboardingStepData,
      nextStatus?: VerificationStatus,
      nextNote?: string
    ) => {
      const current = getClientSnapshot();
      writeSellerState({
        ...current,
        onboardingStepData: nextData,
        verificationStatus: nextStatus ?? current.verificationStatus,
        verificationNote: nextNote ?? current.verificationNote,
      });
    },
    []
  );

  const setVerificationStatus = useCallback(
    (status: VerificationStatus, note?: string) => {
      const current = getClientSnapshot();
      writeSellerState({
        ...current,
        verificationStatus: status,
        verificationNote: note ?? current.verificationNote,
      });
    },
    []
  );

  const updateStoreProfile = useCallback((nextProfile: SellerStoreProfile) => {
    const current = getClientSnapshot();
    writeSellerState({
      ...current,
      storeProfile: nextProfile,
    });
  }, []);

  const addProduct = useCallback((input: SellerProductInput) => {
    const current = getClientSnapshot();
    const totalStock = computeProductTotalStock(
      input.variants,
      input.stockQuantity
    );
    const created: SellerProductRecord = {
      ...input,
      id: `sp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      stockQuantity: totalStock,
      updatedAt: todayFormatted(),
      unitsSoldDemo: 0,
    };
    writeSellerState({
      ...current,
      products: [created, ...current.products],
    });
    return created;
  }, []);

  const updateProduct = useCallback(
    (id: string, input: SellerProductInput) => {
      const current = getClientSnapshot();
      const totalStock = computeProductTotalStock(
        input.variants,
        input.stockQuantity
      );
      writeSellerState({
        ...current,
        products: current.products.map((item) =>
          item.id === id
            ? {
                ...item,
                ...input,
                stockQuantity: totalStock,
                updatedAt: todayFormatted(),
              }
            : item
        ),
      });
    },
    []
  );

  const deleteProduct = useCallback((id: string) => {
    const current = getClientSnapshot();
    writeSellerState({
      ...current,
      products: current.products.filter((item) => item.id !== id),
    });
  }, []);

  const updateProductApprovalStatus = useCallback(
    (id: string, status: SellerProductApprovalStatus) => {
      const current = getClientSnapshot();
      writeSellerState({
        ...current,
        products: current.products.map((item) =>
          item.id === id
            ? {
                ...item,
                approvalStatus: status,
                approvalNote:
                  status === "Pending Approval"
                    ? "Submitted for marketplace catalog review (demo status)."
                    : item.approvalNote,
                updatedAt: todayFormatted(),
              }
            : item
        ),
      });
    },
    []
  );

  const updateInventoryStock = useCallback(
    (productId: string, variantId: string | null, nextStock: number) => {
      const safeStock = Math.max(0, Math.floor(Number(nextStock) || 0));
      const current = getClientSnapshot();
      writeSellerState({
        ...current,
        products: current.products.map((product) => {
          if (product.id !== productId) return product;
          if (!variantId || product.variants.length === 0) {
            return {
              ...product,
              stockQuantity: safeStock,
              updatedAt: todayFormatted(),
            };
          }
          const updatedVariants = product.variants.map((variant) =>
            variant.id === variantId ? { ...variant, stock: safeStock } : variant
          );
          return {
            ...product,
            variants: updatedVariants,
            stockQuantity: computeProductTotalStock(
              updatedVariants,
              product.stockQuantity
            ),
            updatedAt: todayFormatted(),
          };
        }),
      });
    },
    []
  );

  const updateSubOrderStatus = useCallback(
    (
      subOrderId: string,
      nextStatus: SellerOrderStatus,
      tracking?: { carrier?: string; number?: string }
    ) => {
      const current = getClientSnapshot();
      writeSellerState({
        ...current,
        subOrders: current.subOrders.map((order) => {
          if (order.subOrderId !== subOrderId) return order;
          return {
            ...order,
            orderStatus: nextStatus,
            paymentStatus:
              nextStatus === "Cancelled" || nextStatus === "Returned"
                ? "Refunded (Demo)"
                : order.paymentStatus,
            trackingCarrier: tracking?.carrier ?? order.trackingCarrier,
            trackingNumber: tracking?.number ?? order.trackingNumber,
          };
        }),
      });
    },
    []
  );

  const updateCommissionConfig = useCallback((next: SellerCommissionConfig) => {
    const current = getClientSnapshot();
    writeSellerState({
      ...current,
      commissionConfig: {
        ...next,
        fashionRatePercent: Math.min(40, Math.max(0, next.fashionRatePercent)),
        beautyRatePercent: Math.min(40, Math.max(0, next.beautyRatePercent)),
      },
    });
  }, []);

  const replyToReview = useCallback((reviewId: string, replyText: string) => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    const current = getClientSnapshot();
    writeSellerState({
      ...current,
      reviews: current.reviews.map((review) =>
        review.id === reviewId
          ? {
              ...review,
              status: "Replied (Demo)",
              sellerReply: trimmed,
              repliedAt: todayFormatted(),
            }
          : review
      ),
    });
  }, []);

  const updateSettings = useCallback((next: SellerSettingsState) => {
    const current = getClientSnapshot();
    writeSellerState({
      ...current,
      settings: next,
    });
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    const current = getClientSnapshot();
    writeSellerState({
      ...current,
      notifications: current.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    });
  }, []);

  const resetDemoState = useCallback(() => {
    writeSellerState(DEFAULT_SELLER_STATE);
  }, []);

  const value = useMemo<SellerContextValue>(
    () => ({
      storeProfile: state.storeProfile,
      verificationStatus: state.verificationStatus,
      verificationNote: state.verificationNote,
      onboardingStepData: state.onboardingStepData,
      products: state.products,
      subOrders: state.subOrders,
      payouts: state.payouts,
      reviews: state.reviews,
      notifications: state.notifications,
      commissionConfig: state.commissionConfig,
      settings: state.settings,
      updateOnboardingData,
      setVerificationStatus,
      updateStoreProfile,
      addProduct,
      updateProduct,
      deleteProduct,
      updateProductApprovalStatus,
      updateInventoryStock,
      updateSubOrderStatus,
      updateCommissionConfig,
      replyToReview,
      updateSettings,
      markNotificationRead,
      resetDemoState,
    }),
    [
      state,
      updateOnboardingData,
      setVerificationStatus,
      updateStoreProfile,
      addProduct,
      updateProduct,
      deleteProduct,
      updateProductApprovalStatus,
      updateInventoryStock,
      updateSubOrderStatus,
      updateCommissionConfig,
      replyToReview,
      updateSettings,
      markNotificationRead,
      resetDemoState,
    ]
  );

  return (
    <SellerContext.Provider value={value}>{children}</SellerContext.Provider>
  );
}

export function useSeller(): SellerContextValue {
  const ctx = useContext(SellerContext);
  if (!ctx) {
    throw new Error("useSeller must be used inside SellerProvider.");
  }
  return ctx;
}
