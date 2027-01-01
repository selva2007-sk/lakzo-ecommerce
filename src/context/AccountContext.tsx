"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { DEFAULT_ACCOUNT_STATE, SAMPLE_CUSTOMER_ORDERS } from "@/data/account";
import type { AddressFormValues } from "@/lib/accountValidation";
import type {
  CustomerAccountState,
  CustomerAddress,
  CustomerOrder,
  CustomerProfile,
  NotificationPreferences,
  SecurityPreferences,
} from "@/types/account";

export const LAKZO_DEMO_ACCOUNT_STORAGE_KEY = "lakzo_demo_account_v1";

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedState: CustomerAccountState = DEFAULT_ACCOUNT_STATE;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emitAccountChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

function getServerSnapshot(): CustomerAccountState {
  return DEFAULT_ACCOUNT_STATE;
}

function getClientSnapshot(): CustomerAccountState {
  if (typeof window === "undefined") {
    return DEFAULT_ACCOUNT_STATE;
  }

  try {
    const raw = window.localStorage.getItem(LAKZO_DEMO_ACCOUNT_STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedState = DEFAULT_ACCOUNT_STATE;
      return DEFAULT_ACCOUNT_STATE;
    }

    if (raw === cachedRaw) {
      return cachedState;
    }

    const parsed = JSON.parse(raw) as Partial<CustomerAccountState>;
    const normalized: CustomerAccountState = {
      profile: {
        ...DEFAULT_ACCOUNT_STATE.profile,
        ...parsed.profile,
      },
      addresses: Array.isArray(parsed.addresses)
        ? parsed.addresses
        : DEFAULT_ACCOUNT_STATE.addresses,
      demoOrders: Array.isArray(parsed.demoOrders) ? parsed.demoOrders : [],
      notifications: {
        ...DEFAULT_ACCOUNT_STATE.notifications,
        ...parsed.notifications,
      },
      security: {
        ...DEFAULT_ACCOUNT_STATE.security,
        ...parsed.security,
      },
      deletionRequested: Boolean(parsed.deletionRequested),
    };

    cachedRaw = raw;
    cachedState = normalized;
    return cachedState;
  } catch {
    return DEFAULT_ACCOUNT_STATE;
  }
}

function writeAccountState(nextState: CustomerAccountState): void {
  if (typeof window === "undefined") {
    return;
  }

  const serialized = JSON.stringify(nextState);
  cachedRaw = serialized;
  cachedState = nextState;

  try {
    window.localStorage.setItem(LAKZO_DEMO_ACCOUNT_STORAGE_KEY, serialized);
  } catch {
    // Ignore quota/privacy-mode errors cleanly.
  }
  emitAccountChange();
}

export interface AccountContextValue {
  profile: CustomerProfile;
  addresses: readonly CustomerAddress[];
  orders: readonly CustomerOrder[];
  notifications: NotificationPreferences;
  security: SecurityPreferences;
  deletionRequested: boolean;
  updateProfile: (nextProfile: CustomerProfile) => void;
  addAddress: (values: AddressFormValues) => CustomerAddress;
  updateAddress: (id: string, values: AddressFormValues) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  updateNotifications: (next: NotificationPreferences) => void;
  updateSecurity: (next: SecurityPreferences) => void;
  createDemoOrder: (
    orderInput: Omit<CustomerOrder, "id" | "orderDate" | "isSampleData">
  ) => CustomerOrder;
  requestAccountDeletion: () => void;
  cancelDeletionRequest: () => void;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const updateProfile = useCallback(
    (nextProfile: CustomerProfile) => {
      const current = getClientSnapshot();
      writeAccountState({
        ...current,
        profile: nextProfile,
      });
    },
    []
  );

  const addAddress = useCallback((values: AddressFormValues): CustomerAddress => {
    const current = getClientSnapshot();
    const shouldBeDefault = values.isDefault || current.addresses.length === 0;
    const newAddress: CustomerAddress = {
      ...values,
      id: `addr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      isDefault: shouldBeDefault,
    };

    const existing = shouldBeDefault
      ? current.addresses.map((addr) => ({ ...addr, isDefault: false }))
      : [...current.addresses];

    writeAccountState({
      ...current,
      addresses: [newAddress, ...existing],
    });
    return newAddress;
  }, []);

  const updateAddress = useCallback((id: string, values: AddressFormValues) => {
    const current = getClientSnapshot();
    const shouldBeDefault = values.isDefault;

    const updated = current.addresses.map((addr) => {
      if (addr.id === id) {
        return { ...values, id };
      }
      return shouldBeDefault ? { ...addr, isDefault: false } : addr;
    });

    // Ensure at least one default exists if addresses remain
    const hasDefault = updated.some((addr) => addr.isDefault);
    const finalized =
      !hasDefault && updated.length > 0
        ? updated.map((addr, idx) =>
            idx === 0 ? { ...addr, isDefault: true } : addr
          )
        : updated;

    writeAccountState({
      ...current,
      addresses: finalized,
    });
  }, []);

  const deleteAddress = useCallback((id: string) => {
    const current = getClientSnapshot();
    const remaining = current.addresses.filter((addr) => addr.id !== id);
    const hasDefault = remaining.some((addr) => addr.isDefault);

    const finalized =
      !hasDefault && remaining.length > 0
        ? remaining.map((addr, idx) =>
            idx === 0 ? { ...addr, isDefault: true } : addr
          )
        : remaining;

    writeAccountState({
      ...current,
      addresses: finalized,
    });
  }, []);

  const setDefaultAddress = useCallback((id: string) => {
    const current = getClientSnapshot();
    writeAccountState({
      ...current,
      addresses: current.addresses.map((addr) => ({
        ...addr,
        isDefault: addr.id === id,
      })),
    });
  }, []);

  const updateNotifications = useCallback((next: NotificationPreferences) => {
    const current = getClientSnapshot();
    writeAccountState({
      ...current,
      notifications: next,
    });
  }, []);

  const updateSecurity = useCallback((next: SecurityPreferences) => {
    const current = getClientSnapshot();
    writeAccountState({
      ...current,
      security: next,
    });
  }, []);

  const requestAccountDeletion = useCallback(() => {
    const current = getClientSnapshot();
    writeAccountState({
      ...current,
      deletionRequested: true,
    });
  }, []);

  const cancelDeletionRequest = useCallback(() => {
    const current = getClientSnapshot();
    writeAccountState({
      ...current,
      deletionRequested: false,
    });
  }, []);

  const createDemoOrder = useCallback(
    (
      orderInput: Omit<CustomerOrder, "id" | "orderDate" | "isSampleData">
    ): CustomerOrder => {
      const current = getClientSnapshot();
      const suffix = Math.floor(1000 + Math.random() * 9000);
      const timeCode = String(Date.now()).slice(-4);
      const newOrder: CustomerOrder = {
        ...orderInput,
        id: `LKZ-DEMO-${timeCode}${suffix}`,
        orderDate: "19 Dec 2026 (Demo)",
        isSampleData: true,
      };

      writeAccountState({
        ...current,
        demoOrders: [newOrder, ...current.demoOrders],
      });
      return newOrder;
    },
    []
  );

  const allOrders = useMemo(
    () => [...state.demoOrders, ...SAMPLE_CUSTOMER_ORDERS],
    [state.demoOrders]
  );

  const value = useMemo<AccountContextValue>(
    () => ({
      profile: state.profile,
      addresses: state.addresses,
      orders: allOrders,
      notifications: state.notifications,
      security: state.security,
      deletionRequested: state.deletionRequested,
      updateProfile,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      updateNotifications,
      updateSecurity,
      createDemoOrder,
      requestAccountDeletion,
      cancelDeletionRequest,
    }),
    [
      state,
      allOrders,
      updateProfile,
      addAddress,
      updateAddress,
      deleteAddress,
      setDefaultAddress,
      updateNotifications,
      updateSecurity,
      createDemoOrder,
      requestAccountDeletion,
      cancelDeletionRequest,
    ]
  );

  return (
    <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
  );
}

export function useAccount(): AccountContextValue {
  const ctx = useContext(AccountContext);
  if (!ctx) {
    throw new Error("useAccount must be used within AccountProvider");
  }
  return ctx;
}
