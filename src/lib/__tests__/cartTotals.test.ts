import { describe, expect, it } from "vitest";
import { CATALOG_PRODUCTS } from "@/data/products";
import {
  calculateCartTotals,
  evaluateDemoCoupon,
  isValidDemoCoupon,
} from "@/lib/cartTotals";
import type { CartItem } from "@/types/catalog";

describe("cartTotals", () => {
  it("computes MRP subtotal, product discount, demo coupon discount, and estimated total dynamically", () => {
    const blazer = CATALOG_PRODUCTS[0]; // 4499 (MRP 5999)
    const serum = CATALOG_PRODUCTS[2]; // 1450 (MRP 1800)

    const items: CartItem[] = [
      { id: "1", product: blazer, quantity: 2, selectedVariant: "XS" },
      { id: "2", product: serum, quantity: 1, selectedVariant: "30 ml" },
    ];

    const summary = calculateCartTotals(items, null);
    expect(summary.itemCount).toBe(3);
    expect(summary.mrpTotalInr).toBe(5999 * 2 + 1800);
    expect(summary.sellingSubtotalInr).toBe(4499 * 2 + 1450);
    expect(summary.productDiscountInr).toBe(1500 * 2 + 350);
    expect(summary.couponDiscountInr).toBe(0);
    expect(summary.estimatedTotalInr).toBe(10448);

    const withCoupon = calculateCartTotals(items, "lakzo10");
    expect(withCoupon.couponCode).toBe("LAKZO10");
    expect(withCoupon.couponDiscountInr).toBe(1000); // capped at 1000
    expect(withCoupon.estimatedTotalInr).toBe(9448);

    expect(isValidDemoCoupon("WELCOME10")).toBe(true);
    expect(isValidDemoCoupon("LAKZO20")).toBe(true);
    expect(isValidDemoCoupon("INVALID")).toBe(false);

    expect(evaluateDemoCoupon("WELCOME10", 1500).discountInr).toBe(150);
    expect(evaluateDemoCoupon("LAKZO20", 1500).valid).toBe(false);
    expect(evaluateDemoCoupon("LAKZO20", 4000).discountInr).toBe(800);
  });
});
