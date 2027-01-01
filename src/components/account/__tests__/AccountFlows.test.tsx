import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AccountDashboardView } from "@/components/account/AccountDashboardView";
import { AccountSecurityView } from "@/components/account/AccountSecurityView";
import { AccountSettingsView } from "@/components/account/AccountSettingsView";
import { AccountShell } from "@/components/account/AccountShell";
import { AddressManagementView } from "@/components/account/AddressManagementView";
import { OrderDetailView } from "@/components/account/OrderDetailView";
import { OrderHistoryView } from "@/components/account/OrderHistoryView";
import { ProfileManagementView } from "@/components/account/ProfileManagementView";
import { SAMPLE_CUSTOMER_ORDERS } from "@/data/account";
import { AccountProvider } from "@/context/AccountContext";
import { StorefrontProvider } from "@/context/StorefrontContext";

vi.mock("next/navigation", () => ({
  usePathname: () => "/account",
  useRouter: () => ({ push: vi.fn() }),
}));

function renderAccount(ui: React.ReactNode) {
  return render(
    <AccountProvider>
      <StorefrontProvider>
        <AccountShell>{ui}</AccountShell>
      </StorefrontProvider>
    </AccountProvider>
  );
}

describe("LAKZO Customer Account & Profile", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it("renders dashboard with welcome message, summary counts, recent orders, and quick links", () => {
    renderAccount(<AccountDashboardView />);

    expect(
      screen.getByRole("heading", { name: /Hello, Ananya Sharma/i })
    ).toBeInTheDocument();
    expect(screen.getByText("Saved Addresses")).toBeInTheDocument();
    expect(screen.getByText("Wishlist Items")).toBeInTheDocument();
    expect(screen.getByText("LKZ-2026-8412")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Edit Profile/i })
    ).toHaveAttribute("href", "/account/profile");
    expect(
      screen.getByRole("link", { name: /Manage Addresses/i })
    ).toHaveAttribute("href", "/account/addresses");
  });

  it("supports profile editing, validation, cancel, and saving changes", () => {
    renderAccount(<ProfileManagementView />);

    fireEvent.click(screen.getByRole("button", { name: "Edit Profile" }));

    const emailInput = screen.getByLabelText("Email Address");
    fireEvent.change(emailInput, { target: { value: "invalid-email" } });
    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(
      screen.getByText("Please enter a valid email address.")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("ananya.sharma@lakzo.in")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Edit Profile" }));
    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Ananya Verma" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(screen.getAllByText("Ananya Verma").length).toBeGreaterThan(0);
  });

  it("supports address add, edit, default switching, and delete confirmation", () => {
    renderAccount(<AddressManagementView />);

    fireEvent.click(screen.getByRole("button", { name: "Add Address" }));
    const form = screen.getByRole("form", { name: "Add address form" });

    fireEvent.change(within(form).getByLabelText("Full Name"), {
      target: { value: "Rohan Mehta" },
    });
    fireEvent.change(within(form).getByLabelText("Mobile Number"), {
      target: { value: "9123456789" },
    });
    fireEvent.change(within(form).getByLabelText("PIN Code"), {
      target: { value: "560001" },
    });
    fireEvent.change(
      within(form).getByLabelText("House / Building Details"),
      { target: { value: "88 Indiranagar 100ft Rd" } }
    );
    fireEvent.change(within(form).getByLabelText("Street / Area"), {
      target: { value: "HAL 2nd Stage" },
    });
    fireEvent.change(within(form).getByLabelText("City"), {
      target: { value: "Bengaluru" },
    });
    fireEvent.change(within(form).getByLabelText("District"), {
      target: { value: "Bengaluru Urban" },
    });
    fireEvent.change(within(form).getByLabelText("State"), {
      target: { value: "Karnataka" },
    });
    fireEvent.click(within(form).getByRole("button", { name: "Other" }));
    fireEvent.click(
      within(form).getByLabelText("Set as default delivery address")
    );
    fireEvent.click(within(form).getByRole("button", { name: "Save Address" }));

    expect(screen.getByText("Rohan Mehta")).toBeInTheDocument();
    expect(screen.getByText("3 saved", { exact: false })).toBeInTheDocument();

    // Set second address as default and verify delete confirmation
    const setDefaultButtons = screen.getAllByRole("button", {
      name: "Set as Default",
    });
    fireEvent.click(setDefaultButtons[0]);
    expect(
      screen.getByText("Default delivery address updated.")
    ).toBeInTheDocument();

    const deleteButtons = screen.getAllByRole("button", { name: "Delete" });
    fireEvent.click(deleteButtons[0]);
    expect(screen.getByText("Delete this address?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Confirm Delete" }));
    expect(screen.getByText("Address deleted.")).toBeInTheDocument();
  });

  it("displays demo order history with status filtering and order detail view", () => {
    renderAccount(<OrderHistoryView />);

    expect(screen.getByText("Demo Order Data")).toBeInTheDocument();
    expect(screen.getByText("LKZ-2026-8412")).toBeInTheDocument();
    expect(screen.getByText("LKZ-2026-8590")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Returned" }));
    expect(screen.getByText("LKZ-2026-7940")).toBeInTheDocument();
    expect(screen.queryByText("LKZ-2026-8412")).not.toBeInTheDocument();

    renderAccount(<OrderDetailView order={SAMPLE_CUSTOMER_ORDERS[0]} />);
    expect(
      screen.getByRole("heading", { name: "Order LKZ-2026-8412" })
    ).toBeInTheDocument();
    expect(screen.getByText("₹5,949")).toBeInTheDocument();
  });

  it("handles account settings, logout confirmation, deletion request, and security without storing passwords", () => {
    renderAccount(
      <>
        <AccountSettingsView />
        <AccountSecurityView />
      </>
    );

    // Logout confirmation
    fireEvent.click(screen.getByRole("button", { name: "Log Out" }));
    expect(
      screen.getByText("Are you sure you want to log out?")
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Confirm Logout" }));
    expect(
      screen.getByText(/Logout confirmed in frontend demo/i)
    ).toBeInTheDocument();

    // Account deletion request (demo only)
    fireEvent.click(
      screen.getByRole("button", { name: "Request Account Deletion" })
    );
    fireEvent.click(screen.getByRole("button", { name: "Confirm Request" }));
    expect(
      screen.getAllByText(/Deletion request recorded/i).length
    ).toBeGreaterThan(0);

    // Password change validation (does not store passwords in localStorage)
    fireEvent.change(screen.getByLabelText("Current Password"), {
      target: { value: "OldPass123" },
    });
    fireEvent.change(screen.getByLabelText("New Password"), {
      target: { value: "NewPass123" },
    });
    fireEvent.change(screen.getByLabelText("Confirm New Password"), {
      target: { value: "NewPass123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Update Password" }));
    expect(
      screen.getByText(/No password was stored/i)
    ).toBeInTheDocument();
    const stored = window.localStorage.getItem("lakzo_demo_account_v1") ?? "";
    expect(stored).not.toContain("NewPass123");
    expect(stored).not.toContain("OldPass123");
  });
});
