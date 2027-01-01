import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CategoryCollectionView } from "@/components/catalog/CategoryCollectionView";
import { LakzoShell } from "@/components/layout/LakzoShell";
import { StorefrontProvider } from "@/context/StorefrontContext";

vi.mock("next/navigation", () => ({
  usePathname: () => "/women",
  useRouter: () => ({ push: vi.fn() }),
}));

function renderListingPage(
  category: "fashion" | "beauty" | "men" | "women" | "kids",
  title: string
) {
  return render(
    <StorefrontProvider>
      <LakzoShell>
        <CategoryCollectionView
          category={category}
          title={title}
          description={`${title} collection description.`}
        />
      </LakzoShell>
    </StorefrontProvider>
  );
}

describe("CategoryCollectionView (PLPs)", () => {
  it("renders women listing page with breadcrumb, sidebar filters, sort options, and product cards", () => {
    renderListingPage("women", "Women");

    expect(
      screen.getByRole("navigation", { name: "Breadcrumb" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Women" })
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Women product filters")).toBeInTheDocument();

    const sortSelect = screen.getByLabelText("Sort products");
    expect(sortSelect).toHaveValue("recommended");
    expect(
      within(sortSelect).getByRole("option", { name: "Discount: High to Low" })
    ).toBeInTheDocument();
    expect(
      within(sortSelect).getByRole("option", { name: "Newest" })
    ).toBeInTheDocument();
  });

  it("filters beauty products by skin type and product type and allows resetting empty states", () => {
    renderListingPage("beauty", "Beauty & Personal Care");

    const sidebar = screen.getByLabelText(
      "Beauty & Personal Care product filters"
    );

    fireEvent.click(within(sidebar).getByLabelText("Serum"));
    expect(
      screen.getByText("Botanical Barrier Glow Serum (30 ml)")
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Velvet Matte Mineral Compact")
    ).not.toBeInTheDocument();

    // Combine with an incompatible skin type to trigger empty results state
    fireEvent.click(within(sidebar).getByLabelText("Dry & Dehydrated"));
    expect(
      screen.getByText("No matching pieces found in Beauty & Personal Care")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reset Filters" }));
    expect(
      screen.getByText("Velvet Matte Mineral Compact")
    ).toBeInTheDocument();
  });

  it("filters fashion products across gender, brand, and price range and supports chip removal", () => {
    renderListingPage("fashion", "Fashion");

    const sidebar = screen.getByLabelText("Fashion product filters");
    fireEvent.click(within(sidebar).getByLabelText("Men"));
    fireEvent.click(within(sidebar).getByLabelText("KALA STUDIO"));
    fireEvent.click(within(sidebar).getByLabelText("Above ₹6,000"));

    expect(
      screen.getByText("Charcoal Wool-Blend Overcoat")
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Structured Ivory Blazer Dress")
    ).not.toBeInTheDocument();

    const chipsRegion = screen.getByLabelText("Active filters");
    fireEvent.click(
      within(chipsRegion).getByRole("button", {
        name: "Remove filter Above ₹6,000",
      })
    );
    expect(screen.getByText("Charcoal Linen Overshirt")).toBeInTheDocument();
  });

  it("opens the mobile filter drawer, applies a filter, and updates results", () => {
    renderListingPage("kids", "Kids");

    fireEvent.click(screen.getByRole("button", { name: /Open filters/i }));

    const drawer = screen.getByRole("dialog", { name: "Filter products" });
    fireEvent.click(within(drawer).getByLabelText("Knitwear"));
    fireEvent.click(
      within(drawer).getByRole("button", { name: /Show 1 Item/i })
    );

    expect(
      screen.queryByRole("dialog", { name: "Filter products" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("Organic Knit Sweater & Trouser Set")
    ).toBeInTheDocument();
  });

  it("updates sorting order and supports wishlist and cart on listing pages", () => {
    renderListingPage("men", "Men");

    const sortSelect = screen.getByLabelText("Sort products");
    fireEvent.change(sortSelect, { target: { value: "price-desc" } });

    const headings = screen.getAllByRole("heading", { level: 3 });
    expect(headings[0]).toHaveTextContent("Charcoal Wool-Blend Overcoat");

    fireEvent.click(
      screen.getByRole("button", {
        name: "Add Charcoal Wool-Blend Overcoat to wishlist",
      })
    );
    expect(
      screen.getByRole("button", { name: "Wishlist (1 items)" })
    ).toBeInTheDocument();

    const addButtons = screen.getAllByRole("button", { name: "Add to Cart" });
    fireEvent.click(addButtons[0]);
    expect(
      screen.getByRole("button", { name: "Shopping bag (1 items)" })
    ).toBeInTheDocument();
  });
});
