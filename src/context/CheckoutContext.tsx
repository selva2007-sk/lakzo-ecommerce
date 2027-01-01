"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAccount } from "@/context/AccountContext";
import type { PaymentMethodId } from "@/types/account";

export interface CheckoutContextValue {
  selectedAddressId: string;
  setSelectedAddressId: (id: string) => void;
  deliveryOptionId: "standard";
  setDeliveryOptionId: (id: "standard") => void;
  paymentMethod: PaymentMethodId;
  setPaymentMethod: (method: PaymentMethodId) => void;
}

const CheckoutContext = createContext<CheckoutContextValue | null>(null);

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const { addresses } = useAccount();
  const [explicitAddressId, setExplicitAddressId] = useState<string | null>(
    null
  );
  const [deliveryOptionId, setDeliveryOptionId] =
    useState<"standard">("standard");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("upi");

  const resolvedAddressId = useMemo(() => {
    if (
      explicitAddressId &&
      addresses.some((addr) => addr.id === explicitAddressId)
    ) {
      return explicitAddressId;
    }
    return (
      addresses.find((addr) => addr.isDefault)?.id ?? addresses[0]?.id ?? ""
    );
  }, [explicitAddressId, addresses]);

  const value = useMemo<CheckoutContextValue>(
    () => ({
      selectedAddressId: resolvedAddressId,
      setSelectedAddressId: setExplicitAddressId,
      deliveryOptionId,
      setDeliveryOptionId,
      paymentMethod,
      setPaymentMethod,
    }),
    [resolvedAddressId, deliveryOptionId, paymentMethod]
  );

  return (
    <CheckoutContext.Provider value={value}>
      {children}
    </CheckoutContext.Provider>
  );
}

export function useCheckout(): CheckoutContextValue {
  const ctx = useContext(CheckoutContext);
  if (!ctx) {
    throw new Error("useCheckout must be used within CheckoutProvider");
  }
  return ctx;
}
