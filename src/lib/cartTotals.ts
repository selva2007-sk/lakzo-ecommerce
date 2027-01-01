import type { CartItem } from "@/types/catalog";

export interface DemoCouponRule {
  code: string;
  discountPercent: number;
  maxDiscountInr: number;
  minSubtotalInr: number;
  description: string;
}

export const DEMO_COUPONS: readonly DemoCouponRule[] = [
  {
    code: "WELCOME10",
    discountPercent: 10,
    maxDiscountInr: 1000,
    minSubtotalInr: 999,
    description: "10% off up to ₹1,000 on orders ₹999+ (Demo)",
  },
  {
    code: "LAKZO20",
    discountPercent: 20,
    maxDiscountInr: 2000,
    minSubtotalInr: 2999,
    description: "20% off up to ₹2,000 on orders ₹2,999+ (Demo)",
  },
  {
    code: "LAKZO10",
    discountPercent: 10,
    maxDiscountInr: 1000,
    minSubtotalInr: 0,
    description: "10% off up to ₹1,000 (Demo)",
  },
];

export interface CouponEvaluationResult {
  valid: boolean;
  rule: DemoCouponRule | null;
  discountInr: number;
  message: string | null;
}

export interface CartTotalsSummary {
  itemCount: number;
  mrpTotalInr: number;
  sellingSubtotalInr: number;
  productDiscountInr: number;
  couponCode: string | null;
  couponDiscountInr: number;
  deliveryFeeInr: number;
  taxInr: number;
  estimatedTotalInr: number;
}

export function evaluateDemoCoupon(
  rawCode: string,
  sellingSubtotalInr: number
): CouponEvaluationResult {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, rule: null, discountInr: 0, message: null };
  }

  const rule = DEMO_COUPONS.find((item) => item.code === normalized) ?? null;
  if (!rule) {
    return {
      valid: false,
      rule: null,
      discountInr: 0,
      message: "Demo coupon code not recognized. Try WELCOME10 or LAKZO20.",
    };
  }

  if (sellingSubtotalInr < rule.minSubtotalInr) {
    return {
      valid: false,
      rule,
      discountInr: 0,
      message: `${rule.code} requires a minimum subtotal of ₹${rule.minSubtotalInr.toLocaleString("en-IN")} (Demo).`,
    };
  }

  const discountInr = Math.min(
    rule.maxDiscountInr,
    Math.round((sellingSubtotalInr * rule.discountPercent) / 100)
  );

  return {
    valid: true,
    rule,
    discountInr,
    message: null,
  };
}

export function isValidDemoCoupon(code: string): boolean {
  const normalized = code.trim().toUpperCase();
  return DEMO_COUPONS.some((item) => item.code === normalized);
}

/**
 * Computes dynamic INR totals from active cart items.
 * Coupon, delivery, and tax fields are clearly demo placeholders pending backend APIs.
 */
export function calculateCartTotals(
  cartItems: readonly CartItem[],
  couponCode: string | null = null
): CartTotalsSummary {
  let itemCount = 0;
  let mrpTotalInr = 0;
  let sellingSubtotalInr = 0;

  for (const item of cartItems) {
    const qty = Math.max(1, item.quantity);
    const unitSelling = item.product.priceInr;
    const unitMrp =
      item.product.originalPriceInr &&
      item.product.originalPriceInr > unitSelling
        ? item.product.originalPriceInr
        : unitSelling;

    itemCount += qty;
    sellingSubtotalInr += unitSelling * qty;
    mrpTotalInr += unitMrp * qty;
  }

  const productDiscountInr = Math.max(0, mrpTotalInr - sellingSubtotalInr);

  const couponEval =
    couponCode && sellingSubtotalInr > 0
      ? evaluateDemoCoupon(couponCode, sellingSubtotalInr)
      : { valid: false, rule: null, discountInr: 0, message: null };

  const deliveryFeeInr = 0;
  const taxInr = 0;
  const estimatedTotalInr = Math.max(
    0,
    sellingSubtotalInr - couponEval.discountInr + deliveryFeeInr + taxInr
  );

  return {
    itemCount,
    mrpTotalInr,
    sellingSubtotalInr,
    productDiscountInr,
    couponCode: couponEval.valid && couponEval.rule ? couponEval.rule.code : null,
    couponDiscountInr: couponEval.discountInr,
    deliveryFeeInr,
    taxInr,
    estimatedTotalInr,
  };
}
