import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProductNotFound from "@/app/products/[slug]/not-found";
import { ProductDetailView } from "@/components/catalog/ProductDetailView";
import { LakzoShell } from "@/components/layout/LakzoShell";
import { StorefrontProvider } from "@/context/StorefrontContext";
import { CATALOG_PRODUCTS } from "@/data/products";

vi.mock("next/navigation", () => ({
  usePathname: () => "/products/structured-linen-blazer-dress",
  useRouter: () => ({ push: vi.fn() }),
}));

function renderPdp(slug: string) {
  const product = CATALOG_PRODUCTS.find((item) => item.slug === slug);
  if (!product) {
    throw new Error(`Test product not found: ${slug}`);
  }
  const related = CATALOG_PRODUCTS.filter(
    (item) => item.id !== product.id
  ).slice(0, 4);

  return render(
    <StorefrontProvider>
      <LakzoShell>
        <ProductDetailView product={product} relatedProducts={related} />
      </LakzoShell>
    </StorefrontProvider>
  );
}

describe("ProductDetailView (PDP)", () => {
  it("renders fashion product details, gallery thumbnails, zoom/enlarge modal, and size guide tab", () => {
    renderPdp("structured-linen-blazer-dress");

    expect(
      screen.getByRole("heading", { name: "Structured Ivory Blazer Dress" })
    ).toBeInTheDocument();
    expect(screen.getByText("₹4,499")).toBeInTheDocument();
    expect(screen.getByText("₹5,999")).toBeInTheDocument();
    expect(screen.getAllByText("25% OFF").length).toBeGreaterThan(0);
    expect(screen.getByText("Sold by AURA ATELIER")).toBeInTheDocument();
    expect(screen.getByText("Verified Seller")).toBeInTheDocument();

    // Switch gallery thumbnail & open enlarged preview modal
    fireEvent.click(
      screen.getByRole("button", { name: /View image 2:/i })
    );
    fireEvent.click(
      screen.getByRole("button", {
        name: "Enlarge preview of Structured Ivory Blazer Dress",
      })
    );
    const modal = screen.getByRole("dialog", {
      name: "Enlarged image preview of Structured Ivory Blazer Dress",
    });
    expect(modal).toBeInTheDocument();
    fireEvent.click(
      within(modal).getByRole("button", { name: "Close enlarged preview" })
    );
    expect(modal).not.toBeInTheDocument();

    // Fashion Size Guide tab
    fireEvent.click(screen.getByRole("tab", { name: "Size Guide" }));
    expect(screen.getByText("Chest / Bust")).toBeInTheDocument();
  });

  it("renders beauty product details with volume variants and Ingredients & Usage tab", () => {
    renderPdp("botanical-barrier-serum-30ml");

    expect(
      screen.getByRole("heading", {
        name: "Botanical Barrier Glow Serum (30 ml)",
      })
    ).toBeInTheDocument();
    expect(screen.getByText("Select Variant / Volume")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "50 ml" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Ingredients & Usage" }));
    expect(
      screen.getByText("Key Ingredients (Supplied Sample Info)")
    ).toBeInTheDocument();
    expect(screen.getByText("How to Use")).toBeInTheDocument();
  });

  it("enforces disabled out-of-stock variants, variant selection validation, and quantity limits", () => {
    renderPdp("structured-linen-blazer-dress");

    // XL has stock: 0 and must be disabled
    const xlButton = screen.getByRole("button", {
      name: "XL (Out of stock)",
    });
    expect(xlButton).toBeDisabled();

    // XS has stock: 4 -> quantity cannot drop below 1 or exceed 4
    const xsButton = screen.getByRole("button", { name: "XS" });
    expect(xsButton).toHaveAttribute("aria-pressed", "true");

    const decBtn = screen.getByRole("button", { name: "Decrease quantity" });
    const incBtn = screen.getByRole("button", { name: "Increase quantity" });
    expect(decBtn).toBeDisabled();

    fireEvent.click(incBtn);
    fireEvent.click(incBtn);
    fireEvent.click(incBtn);
    expect(screen.getByLabelText("Selected quantity")).toHaveTextContent("4");
    expect(incBtn).toBeDisabled();

    // Deselect XS to verify required-variant validation
    fireEvent.click(xsButton);
    fireEvent.click(screen.getAllByRole("button", { name: "Add to Cart" })[0]);
    expect(
      screen.getByText("Please select an available size before adding to cart.")
    ).toBeInTheDocument();
  });

  it("validates 6-digit Indian PIN code in DeliveryChecker", () => {
    renderPdp("charcoal-wool-blend-overcoat");

    const pinInput = screen.getByLabelText("Indian 6-digit PIN code");
    fireEvent.change(pinInput, { target: { value: "123" } });
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(
      screen.getByText(
        "Please enter a valid 6-digit Indian PIN code (e.g. 400001)."
      )
    ).toBeInTheDocument();

    fireEvent.change(pinInput, { target: { value: "400001" } });
    fireEvent.click(screen.getByRole("button", { name: "Check" }));
    expect(screen.getByText("Delivery available to 400001")).toBeInTheDocument();
    expect(
      screen.getByText(/Demo delivery checker using sample PIN rules/i)
    ).toBeInTheDocument();
  });

  it("supports Add to Cart, Buy Now opening the shared bag, and Wishlist toggle", () => {
    renderPdp("structured-linen-blazer-dress");

    // Wishlist
    fireEvent.click(
      screen.getByRole("button", {
        name: "Add Structured Ivory Blazer Dress to wishlist",
      })
    );
    expect(
      screen.getByRole("button", { name: "Wishlist (1 items)" })
    ).toBeInTheDocument();

    // Increase quantity to 2 and click Buy Now -> opens Shopping Bag drawer with 2 items & variant
    fireEvent.click(screen.getByRole("button", { name: "Increase quantity" }));
    fireEvent.click(screen.getByRole("button", { name: "Buy Now" }));

    const dialog = screen.getByRole("dialog", { name: "Shopping Bag" });
    expect(
      within(dialog).getByText("Structured Ivory Blazer Dress")
    ).toBeInTheDocument();
    expect(within(dialog).getByText("Ivory · XS")).toBeInTheDocument();
    expect(within(dialog).getByText("₹8,998")).toBeInTheDocument();
  });

  it("handles unavailable out-of-stock products and invalid-slug not-found view", () => {
    const base = CATALOG_PRODUCTS[0];
    render(
      <StorefrontProvider>
        <LakzoShell>
          <ProductDetailView
            product={{ ...base, inStock: false }}
            relatedProducts={[]}
          />
        </LakzoShell>
      </StorefrontProvider>
    );

    expect(screen.getByText("Currently Unavailable")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Unavailable" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Buy Now" })).toBeDisabled();

    render(<ProductNotFound />);
    expect(
      screen.getByRole("heading", { name: "Product Not Found" })
    ).toBeInTheDocument();
  });
});
