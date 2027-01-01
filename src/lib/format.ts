const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Formats a numeric INR price (e.g. 2499 -> "₹2,499"). */
export function formatINR(amount: number): string {
  return inrFormatter.format(amount);
}

/** Returns integer discount percentage when originalPriceInr > priceInr. */
export function calculateDiscountPercent(
  priceInr: number,
  originalPriceInr?: number
): number | null {
  if (!originalPriceInr || originalPriceInr <= priceInr) {
    return null;
  }
  return Math.round(((originalPriceInr - priceInr) / originalPriceInr) * 100);
}
