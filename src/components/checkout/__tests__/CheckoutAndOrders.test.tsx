import { fireEvent, render, screen, within } from "@testing-library/react";
import { useEffect } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OrderProgressTracker } from "@/components/account/OrderProgressTracker";
import { CheckoutView } from "@/components/checkout/CheckoutView";
import { OrderSuccessView } from "@/components/checkout/OrderSuccessView";
import { AccountProvider, useAccount } from "@/context/AccountContext";
import { CheckoutProvider } from "@/context/CheckoutContext";
import {
  StorefrontProvider,
  useStorefront,
} from "@/context/StorefrontContext";
import { CATALOG_PRODUCTS } from "@/data/products";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/checkout",
  useRouter: () => ({ push: pushMock }),
}));

function SeedCart({ qty = 1 }: { qty?: number }) {
  const { addToCart, cartItems } = useStorefront();
  useEffect(() => {
    if (cartItems.length === 0) {
      addToCart(CATALOG_PRODUCTS[0], {
        quantity: qty,
        selectedVariant: "S",
        selectedColor: "Ivory",
      });
    }
  }, [addToCart, cartItems.length, qty]);
  return null;
}

function renderCheckout({
  seedQty = 1,
  initialStep = 1,
}: {
  seedQty?: number;
  initialStep?: 1 | 2 | 3 | 4;
} = {}) {
  return render(
    <AccountProvider>
      <StorefrontProvider>
        <CheckoutProvider>
          {seedQty > 0 ? <SeedCart qty={seedQty} /> : null}
          <CheckoutView initialStep={initialStep} />
        </CheckoutProvider>
      </StorefrontProvider>
    </AccountProvider>
  );
}

describe("Checkout & Order Management", () => {
  beforeEach(() => {
    pushMock.mockReset();
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it("handles empty cart cleanly on checkout", () => {
    renderCheckout({ seedQty: 0 });

    expect(
      screen.getByRole("heading", { name: "Your Cart Is Empty" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Explore Collections" })
    ).toHaveAttribute("href", "/fashion");
  });

  it("validates new delivery address, applies demo coupon LAKZO20, selects payment, and creates a demo order", () => {
    renderCheckout({ seedQty: 1, initialStep: 1 });

    // Add new address with invalid PIN first
    fireEvent.click(screen.getByRole("button", { name: "Add New Address" }));
    const form = screen.getByRole("form", { name: "Checkout address form" });
    fireEvent.change(within(form).getByLabelText("PIN Code"), {
      target: { value: "001" },
    });
    fireEvent.click(within(form).getByRole("button", { name: "Save Address" }));
    expect(
      screen.getByText("Enter a valid 6-digit Indian PIN code (e.g. 400001).")
    ).toBeInTheDocument();

    // Fill valid Indian address
    fireEvent.change(within(form).getByLabelText("Full Name"), {
      target: { value: "Meera Kapoor" },
    });
    fireEvent.change(within(form).getByLabelText("Mobile Number"), {
      target: { value: "9811223344" },
    });
    fireEvent.change(within(form).getByLabelText("PIN Code"), {
      target: { value: "110001" },
    });
    fireEvent.change(within(form).getByLabelText("House / Building"), {
      target: { value: "14 Janpath" },
    });
    fireEvent.change(within(form).getByLabelText("Street / Area"), {
      target: { value: "Connaught Place" },
    });
    fireEvent.change(within(form).getByLabelText("City"), {
      target: { value: "New Delhi" },
    });
    fireEvent.change(within(form).getByLabelText("District"), {
      target: { value: "New Delhi" },
    });
    fireEvent.change(within(form).getByLabelText("State"), {
      target: { value: "Delhi" },
    });
    fireEvent.click(within(form).getByRole("button", { name: "Save Address" }));

    expect(screen.getByText("Meera Kapoor")).toBeInTheDocument();

    // Apply LAKZO20 coupon (subtotal 4499 >= 2999 -> 20% = 900 off -> 3599)
    fireEvent.change(screen.getByLabelText("Apply Demo Coupon"), {
      target: { value: "LAKZO20" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.getByText(/LAKZO20 applied/i)).toBeInTheDocument();
    expect(screen.getByText("₹3,599")).toBeInTheDocument();

    // Step 1 -> Step 2 (Delivery Options)
    fireEvent.click(
      screen.getByRole("button", { name: "Continue to Delivery Options" })
    );
    expect(
      screen.getByText("Standard Delivery (Demo Estimate)")
    ).toBeInTheDocument();

    // Step 2 -> Step 3 (Payment Method)
    fireEvent.click(
      screen.getByRole("button", { name: "Continue to Payment Method" })
    );
    fireEvent.click(screen.getByLabelText(/Cash on Delivery/i));

    // Step 3 -> Step 4 (Order Review)
    fireEvent.click(
      screen.getByRole("button", { name: "Continue to Order Review" })
    );
    expect(
      screen.getByRole("heading", { name: "Step 4: Order Review" })
    ).toBeInTheDocument();

    // Place Demo Order -> navigates to /order-success/[id]
    fireEvent.click(screen.getByRole("button", { name: "Place Demo Order" }));
    expect(pushMock).toHaveBeenCalledTimes(1);
    expect(pushMock.mock.calls[0][0]).toMatch(/^\/order-success\/LKZ-DEMO-/);
  });

  it("blocks Cash on Delivery when demo order total exceeds ₹15,000", () => {
    // 4 units of 4499 = 17,996 (> 15,000)
    renderCheckout({ seedQty: 4, initialStep: 3 });

    const codRadio = screen.getByLabelText(/Cash on Delivery/i);
    expect(codRadio).toBeDisabled();
    expect(
      screen.getByText("Ineligible for demo orders above ₹15,000.")
    ).toBeInTheDocument();
  });

  it("renders OrderSuccessView for a saved demo order and OrderProgressTracker statuses", () => {
    function OrderSuccessHarness() {
      const { orders } = useAccount();
      return <OrderSuccessView orderId={orders[0].id} />;
    }

    render(
      <AccountProvider>
        <OrderSuccessHarness />
      </AccountProvider>
    );

    expect(
      screen.getByRole("heading", { name: /Thank You — Demo Order Recorded/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View Order" })
    ).toHaveAttribute("href", "/account/orders/LKZ-2026-8412");
    expect(
      screen.getByRole("link", { name: "Continue Shopping" })
    ).toHaveAttribute("href", "/fashion");

    render(<OrderProgressTracker status="Out for Delivery" />);
    expect(screen.getAllByText("Out for Delivery", { selector: "span" }).length).toBeGreaterThan(0);

    render(<OrderProgressTracker status="Return Requested" />);
    expect(screen.getByText("Status: Return Requested")).toBeInTheDocument();
  });
});
