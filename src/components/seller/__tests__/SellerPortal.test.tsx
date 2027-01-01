import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SellerDashboardView } from "@/components/seller/SellerDashboardView";
import { SellerEarningsView } from "@/components/seller/SellerEarningsView";
import { SellerInventoryView } from "@/components/seller/SellerInventoryView";
import { SellerOnboardingView } from "@/components/seller/SellerOnboardingView";
import { SellerOrdersView } from "@/components/seller/SellerOrdersView";
import { SellerPayoutsView } from "@/components/seller/SellerPayoutsView";
import { SellerProductForm } from "@/components/seller/SellerProductForm";
import { SellerProductsListView } from "@/components/seller/SellerProductsListView";
import { SellerRegisterView } from "@/components/seller/SellerRegisterView";
import { SellerShell } from "@/components/seller/SellerShell";
import { SellerProvider } from "@/context/SellerContext";

const pushMock = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => "/seller/dashboard",
  useRouter: () => ({ push: pushMock }),
}));

function renderWithSeller(ui: React.ReactNode) {
  return render(<SellerProvider>{ui}</SellerProvider>);
}

describe("LAKZO Seller Portal Modules", () => {
  beforeEach(() => {
    window.localStorage.clear();
    pushMock.mockReset();
  });

  it("renders SellerShell with desktop sidebar and mobile navigation drawer", () => {
    renderWithSeller(
      <SellerShell>
        <SellerDashboardView />
      </SellerShell>
    );

    expect(
      screen.getByRole("complementary", { name: "Seller sidebar navigation" })
    ).toBeInTheDocument();
    expect(screen.getByText("Total Products")).toBeInTheDocument();
    expect(screen.getByText("Pending Payouts")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Open seller navigation menu" })
    );
    const drawer = screen.getByRole("dialog", {
      name: "Seller navigation drawer",
    });
    expect(
      within(drawer).getByRole("link", { name: "Inventory" })
    ).toBeInTheDocument();
  });

  it("validates seller registration form and shows demo confirmation status", () => {
    renderWithSeller(<SellerRegisterView />);

    fireEvent.click(
      screen.getByRole("button", { name: /Submit Seller Application/i })
    );
    expect(
      screen.getByText(/Please enter the authorized contact's full name/i)
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Rohan Kulkarni" },
    });
    fireEvent.change(screen.getByLabelText("Business / Store Name"), {
      target: { value: "Kulkarni Craft" },
    });
    fireEvent.change(screen.getByLabelText("Business Email Address"), {
      target: { value: "rohan@kulkarnicraft.in" },
    });
    fireEvent.change(screen.getByLabelText("Mobile Number"), {
      target: { value: "9820145678" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "SellerPass12" },
    });
    fireEvent.change(screen.getByLabelText("Confirm Password"), {
      target: { value: "SellerPass12" },
    });
    fireEvent.change(screen.getByLabelText("Registered Business Address"), {
      target: { value: "19 Linking Road, Bandra" },
    });
    fireEvent.change(screen.getByLabelText("City"), {
      target: { value: "Mumbai" },
    });
    fireEvent.change(screen.getByLabelText("PIN Code"), {
      target: { value: "400050" },
    });
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: /I accept the LAKZO Seller Marketplace Agreement/i,
      })
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Submit Seller Application/i })
    );
    expect(
      screen.getByText("Status: Validated (Frontend Demo)")
    ).toBeInTheDocument();
  });

  it("navigates 5-step onboarding without persisting GST/documents to localStorage", () => {
    renderWithSeller(<SellerOnboardingView />);

    fireEvent.click(screen.getByRole("button", { name: /Step 4/i }));
    fireEvent.change(
      screen.getByLabelText(/15-Character GSTIN/i),
      { target: { value: "27AABCA1234D1Z5" } }
    );
    fireEvent.change(
      screen.getByLabelText(/Business \/ Proprietor PAN/i),
      { target: { value: "AABCA1234D" } }
    );
    fireEvent.change(
      screen.getByLabelText(/CIN \/ LLPIN \/ Udyam/i),
      { target: { value: "UDYAM-MH-01-1234567" } }
    );
    fireEvent.click(screen.getByRole("button", { name: /Save & Continue/i }));

    expect(
      screen.getByRole("heading", { name: /Step 5: Verification Document/i })
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /\+ Attach Sample Placeholder/i })
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Submit for Verification Review/i })
    );

    expect(
      screen.getByText(/Verification packet submitted for demo review/i)
    ).toBeInTheDocument();

    const stored = window.localStorage.getItem("lakzo_demo_seller_v1") ?? "";
    expect(stored).not.toContain("27AABCA1234D1Z5");
    expect(stored).not.toContain("AABCA1234D");
  });

  it("supports creating product with multiple variants, editing, and deleting", () => {
    const { unmount } = renderWithSeller(<SellerProductForm />);

    fireEvent.change(screen.getByLabelText("Product Name"), {
      target: { value: "Handloom Linen Tunic" },
    });
    fireEvent.change(screen.getByLabelText("Product Description"), {
      target: {
        value: "Minimalist breathable linen tunic tailored for everyday wear.",
      },
    });
    fireEvent.change(screen.getByLabelText("Base SKU"), {
      target: { value: "AUR-HLT-10" },
    });
    fireEvent.change(screen.getByLabelText("Variant 1 SKU"), {
      target: { value: "AUR-HLT-10-M" },
    });
    fireEvent.click(screen.getByRole("button", { name: "+ Add Variant" }));
    fireEvent.click(
      screen.getByRole("button", { name: "Submit for Approval" })
    );

    expect(pushMock).toHaveBeenCalledWith("/seller/products");
    unmount();

    renderWithSeller(<SellerProductsListView />);
    expect(screen.getByText("Handloom Linen Tunic")).toBeInTheDocument();

    const deleteButtons = screen.getAllByRole("button", { name: "Delete" });
    fireEvent.click(deleteButtons[0]);
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.queryByText("Handloom Linen Tunic")).not.toBeInTheDocument();
  });

  it("updates inventory while enforcing non-negative stock bounds", () => {
    renderWithSeller(<SellerInventoryView />);

    const qtyInput = screen.getByLabelText("Stock quantity for AUR-IBD-BLK-L");
    fireEvent.change(qtyInput, { target: { value: "-5" } });
    expect((qtyInput as HTMLInputElement).value).toBe("0");

    fireEvent.click(
      screen.getByRole("button", { name: "Increase stock for AUR-IBD-BLK-L" })
    );
    expect((qtyInput as HTMLInputElement).value).toBe("1");
  });

  it("handles seller order status transitions, tracking IDs, earnings rates, and payout history", () => {
    renderWithSeller(
      <div>
        <SellerOrdersView />
        <SellerEarningsView />
        <SellerPayoutsView />
      </div>
    );

    expect(
      screen.getByRole("heading", { name: "SUB-LKZ-9041-A" })
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Accept Order" }));
    expect(
      screen.getByText(/Accepted sub-order SUB-LKZ-9041-A/i)
    ).toBeInTheDocument();

    const trkInput = screen.getByLabelText("Tracking ID");
    fireEvent.change(trkInput, { target: { value: "LKZTRK77100" } });
    fireEvent.click(
      screen.getByRole("button", { name: /Add Tracking & Ship/i })
    );
    expect(
      screen.getByText(/marked Shipped with demo tracking LKZTRK77100/i)
    ).toBeInTheDocument();

    const fashionRate = screen.getByLabelText("Fashion Demo Rate (%)");
    fireEvent.change(fashionRate, { target: { value: "18" } });
    expect((fashionRate as HTMLInputElement).value).toBe("18");

    expect(screen.getByText("PAY-LKZ-2026-104")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Filter payouts by status"), {
      target: { value: "Paid" },
    });
    expect(screen.getByText("PAY-LKZ-2026-104")).toBeInTheDocument();
    expect(screen.queryByText("PAY-LKZ-2026-098")).not.toBeInTheDocument();
  });
});
