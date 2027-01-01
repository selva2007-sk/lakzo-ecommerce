import { describe, expect, it } from "vitest";
import {
  SAMPLE_SELLER_PAYOUTS,
  SAMPLE_SELLER_SUB_ORDERS,
} from "@/data/seller";
import {
  calculateSellerEarnings,
  validateOnboardingStep,
  validateSellerProduct,
  validateSellerRegistration,
} from "@/lib/sellerValidation";

describe("sellerValidation & earnings helpers", () => {
  it("validates seller registration fields including Indian mobile and PIN", () => {
    const invalid = validateSellerRegistration({
      fullName: "A",
      businessName: "",
      email: "bad-email",
      mobile: "12345",
      password: "short",
      confirmPassword: "other",
      businessType: "Independent Label",
      businessAddress: "123",
      state: "Maharashtra",
      city: "",
      pinCode: "00123",
      acceptTerms: false,
    });
    expect(invalid.isValid).toBe(false);
    expect(invalid.fieldErrors.mobile).toBeDefined();
    expect(invalid.fieldErrors.pinCode).toBeDefined();
    expect(invalid.fieldErrors.acceptTerms).toBeDefined();

    const valid = validateSellerRegistration({
      fullName: "Ananya Deshmukh",
      businessName: "Aura Atelier Studio",
      email: "atelier@lakzo.in",
      mobile: "9820145678",
      password: "Password123",
      confirmPassword: "Password123",
      businessType: "LLP",
      businessAddress: "42 Kala Ghoda Loft, Fort",
      state: "Maharashtra",
      city: "Mumbai",
      pinCode: "400001",
      acceptTerms: true,
    });
    expect(valid.isValid).toBe(true);
  });

  it("validates Step 4 tax details in memory (PAN and GSTIN formats)", () => {
    const invalidTax = validateOnboardingStep(
      4,
      {
        ownerFullName: "Ananya",
        ownerEmail: "a@b.in",
        ownerMobile: "9820145678",
        businessName: "Aura",
        businessType: "LLP",
        primaryCategory: "Fashion",
        businessAddress: "42 Fort Street",
        city: "Mumbai",
        state: "Maharashtra",
        pinCode: "400001",
      },
      {
        gstRegistered: true,
        gstin: "INVALID",
        panNumber: "BADPAN",
        businessRegNumber: "",
        documents: [],
      }
    );
    expect(invalidTax.isValid).toBe(false);
    expect(invalidTax.fieldErrors.gstin).toBeDefined();
    expect(invalidTax.fieldErrors.panNumber).toBeDefined();
  });

  it("validates product variants for fashion and beauty without negative stock", () => {
    const invalidProd = validateSellerProduct({
      name: "Silk Kurta",
      description: "Crafted handloom silk kurta with tonal piping.",
      category: "fashion",
      subCategory: "Men",
      brand: "AURA",
      gender: "Men",
      sellingPriceInr: 2500,
      originalPriceInr: 2000,
      sku: "AUR-SK-01",
      images: ["/images/prod-silk-kurta.jpg"],
      variants: [
        {
          id: "v1",
          domain: "fashion",
          size: "M",
          color: "Black",
          sku: "AUR-SK-M",
          priceInr: 2500,
          stock: -2,
        },
      ],
      specifications: [],
      stockQuantity: 0,
      approvalStatus: "Draft",
    });
    expect(invalidProd.isValid).toBe(false);
    expect(invalidProd.fieldErrors.originalPriceInr).toBeDefined();
    expect(invalidProd.fieldErrors.variants).toBeDefined();
  });

  it("calculates gross sales, configurable commissions, refunds, and balances dynamically", () => {
    const lowComm = calculateSellerEarnings(
      SAMPLE_SELLER_SUB_ORDERS,
      SAMPLE_SELLER_PAYOUTS,
      {
        fashionRatePercent: 10,
        beautyRatePercent: 10,
        policyLabel: "Test 10%",
      }
    );
    const highComm = calculateSellerEarnings(
      SAMPLE_SELLER_SUB_ORDERS,
      SAMPLE_SELLER_PAYOUTS,
      {
        fashionRatePercent: 20,
        beautyRatePercent: 20,
        policyLabel: "Test 20%",
      }
    );
    expect(lowComm.grossSalesInr).toBeGreaterThan(0);
    expect(highComm.marketplaceCommissionInr).toBeGreaterThan(
      lowComm.marketplaceCommissionInr
    );
    expect(lowComm.netEarningsInr).toBeGreaterThan(highComm.netEarningsInr);
    expect(lowComm.totalPaidInr).toBe(6850);
    expect(lowComm.pendingPayoutsInr).toBe(5520);
  });
});
