import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CartPageView } from "@/components/cart/CartPageView";
import { ProductDetailView } from "@/components/catalog/ProductDetailView";
import { ProductCard } from "@/components/home/ProductCard";
import { LakzoShell } from "@/components/layout/LakzoShell";
import { WishlistPageView } from "@/components/wishlist/WishlistPageView";
import {
  StorefrontProvider,
  useStorefront,
} from "@/context/StorefrontContext";
import { CATALOG_PRODUCTS } from "@/data/products";
import { LAKZO_SHOPPING_STORAGE_KEY } from "@/hooks/useStorefrontState";

vi.mock("next/navigation", () => ({
  usePathname: () => "/cart",
  useRouter: () => ({ push: vi.fn() }),
}));

function renderWithStorefront(ui: React.ReactNode) {
  return render(
    <StorefrontProvider>
      <LakzoShell>{ui}</LakzoShell>
    </StorefrontProvider>
  );
}

function ProductCardHarness() {
  const { wishlistIds, toggleWishlist, addToCart } = useStorefront();
  const product = CATALOG_PRODUCTS[0];
  return (
    <ProductCard
      product={product}
      isWishlisted={wishlistIds.includes(product.id)}
      onToggleWishlist={toggleWishlist}
      onAddToCart={addToCart}
    />
  );
}

describe("Cart & Wishlist Integration", () => {
  it("renders empty states for Cart and Wishlist with expected CTAs", () => {
    renderWithStorefront(
      <>
        <CartPageView />
        <WishlistPageView />
      </>
    );

    expect(
      screen.getByText("Your cart is waiting for something special.")
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: "Continue Shopping" })[0]
    ).toHaveAttribute("href", "/fashion");

    expect(screen.getByText("Your wishlist is empty.")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Explore Collections" })
    ).toHaveAttribute("href", "/fashion");
  });

  it("supports adding from ProductCard without duplicate entries, quantity limits, save for later, restore, and move to wishlist", () => {
    renderWithStorefront(
      <>
        <ProductCardHarness />
        <CartPageView />
        <WishlistPageView />
      </>
    );

    // Add same product twice from ProductCard -> merges into single line with qty 2
    const addButtons = screen.getAllByRole("button", { name: "Add to Cart" });
    fireEvent.click(addButtons[0]);
    fireEvent.click(screen.getByRole("button", { name: "Added to Bag" }));

    expect(
      screen.getByRole("button", { name: "Shopping bag (2 items)" })
    ).toBeInTheDocument();

    const qtyReadout = screen.getByLabelText(
      "Quantity of Structured Ivory Blazer Dress"
    );
    expect(qtyReadout).toHaveTextContent("2");

    // Increase quantity up to stock cap (18 -> let's verify + works and - works)
    fireEvent.click(
      screen.getByRole("button", {
        name: "Increase quantity of Structured Ivory Blazer Dress",
      })
    );
    expect(qtyReadout).toHaveTextContent("3");

    // Apply demo coupon LAKZO10
    fireEvent.change(screen.getByLabelText("Promo Code (Demo Placeholder)"), {
      target: { value: "LAKZO10" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(screen.getByText(/Applied: LAKZO10/i)).toBeInTheDocument();

    // Save for later -> moves out of cart, then Restore to Cart
    fireEvent.click(screen.getByRole("button", { name: "Save for Later" }));
    expect(
      screen.getByText("Your cart is waiting for something special.")
    ).toBeInTheDocument();
    expect(screen.getByText("Saved for Later (1)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Restore to Cart" }));
    expect(
      screen.getByRole("button", { name: "Shopping bag (3 items)" })
    ).toBeInTheDocument();

    // Move to wishlist -> removes from cart and adds to wishlist
    fireEvent.click(screen.getByRole("button", { name: "Move to Wishlist" }));
    expect(
      screen.getByRole("button", { name: "Shopping bag (0 items)" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Wishlist (1 items)" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "View Product" })
    ).toHaveAttribute("href", "/products/structured-linen-blazer-dress");

    // Remove from wishlist
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(screen.getByText("Your wishlist is empty.")).toBeInTheDocument();
  });

  it("enforces PDP variant stock cap and persists cart/wishlist across simulated page refresh", () => {
    const blazer = CATALOG_PRODUCTS[0]; // XS has stock 4
    const { unmount } = renderWithStorefront(
      <ProductDetailView product={blazer} relatedProducts={[]} />
    );

    // Add 3 of XS from PDP and save to wishlist
    const incBtn = screen.getByRole("button", { name: "Increase quantity" });
    fireEvent.click(incBtn);
    fireEvent.click(incBtn);
    fireEvent.click(screen.getAllByRole("button", { name: "Add to Cart" })[0]);
    fireEvent.click(
      screen.getByRole("button", {
        name: "Add Structured Ivory Blazer Dress to wishlist",
      })
    );

    expect(
      screen.getByRole("button", { name: "Shopping bag (3 items)" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Wishlist (1 items)" })
    ).toBeInTheDocument();

    // Unmount and remount fresh provider to simulate page reload
    unmount();
    renderWithStorefront(
      <>
        <CartPageView />
        <WishlistPageView />
      </>
    );

    expect(
      screen.getByRole("button", { name: "Shopping bag (3 items)" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Wishlist (1 items)" })
    ).toBeInTheDocument();
    expect(screen.getByText("Ivory · XS", { exact: false })).toBeInTheDocument();

    // Increasing beyond XS stock (4) is disabled once qty reaches 4
    const cartPlus = screen.getByRole("button", {
      name: "Increase quantity of Structured Ivory Blazer Dress",
    });
    fireEvent.click(cartPlus);
    expect(cartPlus).toBeDisabled();
  });

  it("handles corrupted or outdated localStorage shopping data gracefully", () => {
    window.localStorage.setItem(LAKZO_SHOPPING_STORAGE_KEY, "{broken-json");
    renderWithStorefront(<CartPageView />);
    expect(
      screen.getByText("Your cart is waiting for something special.")
    ).toBeInTheDocument();

    window.localStorage.setItem(
      LAKZO_SHOPPING_STORAGE_KEY,
      JSON.stringify({
        cart: [{ id: "old", productId: "non-existent", quantity: 5 }],
        savedForLater: [],
        wishlistIds: ["non-existent"],
        couponCode: "BADCOUPON",
      })
    );
    const { container } = renderWithStorefront(<CartPageView />);
    expect(
      within(container).getByText("Your cart is waiting for something special.")
    ).toBeInTheDocument();
  });
});
