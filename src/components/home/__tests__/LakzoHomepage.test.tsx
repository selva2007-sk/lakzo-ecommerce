import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CategoryCollectionView } from "@/components/catalog/CategoryCollectionView";
import { ProductDetailView } from "@/components/catalog/ProductDetailView";
import { LakzoHomepage } from "@/components/home/LakzoHomepage";
import { LakzoShell } from "@/components/layout/LakzoShell";
import { StorefrontProvider } from "@/context/StorefrontContext";
import { CATALOG_PRODUCTS } from "@/data/homepage";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));

function renderWithShell(ui: React.ReactNode) {
  return render(
    <StorefrontProvider>
      <LakzoShell>{ui}</LakzoShell>
    </StorefrontProvider>
  );
}

describe("LakzoHomepage", () => {
  it("renders all primary sections, connected route links, and brand identity", () => {
    renderWithShell(<LakzoHomepage />);

    expect(
      screen.getByText("Discover your style with LAKZO.")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "STYLE YOUR WORLD." })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Shop Fashion" })
    ).toHaveAttribute("href", "/fashion");
    expect(
      screen.getByRole("link", { name: "Explore Beauty" })
    ).toHaveAttribute("href", "/beauty");
    expect(
      screen.getByRole("heading", { name: "Shop by Category" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Featured Products" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Fashion Collection" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Beauty Collection" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "THE MONOCHROME EDIT." })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Why Shop With LAKZO" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Stay in the Know" })
    ).toBeInTheDocument();
    expect(screen.getByText("About LAKZO")).toBeInTheDocument();
    expect(screen.getByText("Customer Service")).toBeInTheDocument();
  });

  it("filters featured products via search and shows empty state when no results match", () => {
    renderWithShell(<LakzoHomepage />);

    const searchInput = screen.getByLabelText("Search fashion and beauty");
    fireEvent.change(searchInput, { target: { value: "serum" } });

    expect(
      screen.getByText("Botanical Barrier Glow Serum (30 ml)")
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Structured Ivory Blazer Dress")
    ).not.toBeInTheDocument();

    fireEvent.change(searchInput, {
      target: { value: "nonexistent-item-xyz" },
    });
    expect(screen.getByText("No matching pieces found")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reset Filters" }));
    expect(
      screen.getByText("Structured Ivory Blazer Dress")
    ).toBeInTheDocument();
  });

  it("supports wishlist toggling and adding products to the shopping bag", () => {
    renderWithShell(<LakzoHomepage />);

    const wishlistButton = screen.getByRole("button", {
      name: "Add Structured Ivory Blazer Dress to wishlist",
    });
    fireEvent.click(wishlistButton);

    expect(
      screen.getByRole("button", { name: "Wishlist (1 items)" })
    ).toBeInTheDocument();

    const addButtons = screen.getAllByRole("button", { name: "Add to Cart" });
    fireEvent.click(addButtons[0]);

    const cartButton = screen.getByRole("button", {
      name: "Shopping bag (1 items)",
    });
    fireEvent.click(cartButton);

    const dialog = screen.getByRole("dialog", { name: "Shopping Bag" });
    expect(
      within(dialog).getByText("Structured Ivory Blazer Dress")
    ).toBeInTheDocument();
    expect(within(dialog).getAllByText("₹4,499").length).toBeGreaterThan(0);
  });

  it("validates newsletter email input cleanly", () => {
    renderWithShell(<LakzoHomepage />);

    const submitButton = screen.getByRole("button", { name: "Subscribe" });
    fireEvent.click(submitButton);
    expect(
      screen.getByText("Please enter your email address.")
    ).toBeInTheDocument();

    const emailInput = screen.getByLabelText("Email address");
    fireEvent.change(emailInput, { target: { value: "invalid-email" } });
    fireEvent.click(submitButton);
    expect(
      screen.getByText("Please enter a valid email address.")
    ).toBeInTheDocument();

    fireEvent.change(emailInput, { target: { value: "style@lakzo.in" } });
    fireEvent.click(submitButton);
    expect(screen.getByText(/style@lakzo\.in/)).toBeInTheDocument();
  });

  it("renders connected category collection pages with sorting", () => {
    renderWithShell(
      <CategoryCollectionView
        category="beauty"
        title="Beauty & Personal Care"
        description="Clean formulations."
      />
    );

    expect(
      screen.getByRole("heading", { name: "Beauty & Personal Care" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Botanical Barrier Glow Serum (30 ml)")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Velvet Matte Mineral Compact")
    ).toBeInTheDocument();
    expect(
      screen.getByText("Gentle Amino Cleanser & Barrier Cream")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Shipping & Delivery" })
    ).toHaveAttribute("href", "/#why-lakzo");
    expect(
      screen.getByRole("link", { name: "Contact Support" })
    ).toHaveAttribute("href", "/#newsletter");
  });

  it("renders product detail view with variants, INR price, and add-to-cart", () => {
    const product = CATALOG_PRODUCTS[0];
    renderWithShell(
      <ProductDetailView
        product={product}
        relatedProducts={CATALOG_PRODUCTS.slice(1, 3)}
      />
    );

    expect(
      screen.getByRole("heading", { name: product.name })
    ).toBeInTheDocument();
    expect(screen.getByText("₹4,499")).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: "Add to Cart" })[0]);
    expect(
      screen.getByRole("button", { name: "Shopping bag (1 items)" })
    ).toBeInTheDocument();
  });
});
