import { isValidIndianPinCode } from "@/lib/accountValidation";
import {
  evaluatePasswordStrength,
  isValidEmail,
  isValidEmailOrMobile,
  isValidIndianMobile,
} from "@/lib/authValidation";
import type { ValidationResult } from "@/types/auth";
import type {
  SellerCommissionConfig,
  SellerOnboardingStepData,
  SellerOnboardingTaxMemory,
  SellerPayoutRecord,
  SellerProductRecord,
  SellerProductVariant,
  SellerRegistrationPayload,
  SellerStoreProfile,
  SellerSubOrder,
} from "@/types/seller";

export const GSTIN_REGEX =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

export function isValidGstin(gstin: string): boolean {
  return GSTIN_REGEX.test(gstin.trim().toUpperCase());
}

export function isValidPan(pan: string): boolean {
  return PAN_REGEX.test(pan.trim().toUpperCase());
}

export function validateSellerRegistration(
  payload: SellerRegistrationPayload
): ValidationResult<keyof SellerRegistrationPayload> {
  const fieldErrors: Partial<Record<keyof SellerRegistrationPayload, string>> =
    {};

  if (!payload.fullName.trim() || payload.fullName.trim().length < 2) {
    fieldErrors.fullName = "Please enter the authorized contact's full name.";
  }

  if (!payload.businessName.trim() || payload.businessName.trim().length < 2) {
    fieldErrors.businessName = "Please enter your store or legal business name.";
  }

  if (!isValidEmail(payload.email)) {
    fieldErrors.email = "Please enter a valid business email address.";
  }

  if (!isValidIndianMobile(payload.mobile)) {
    fieldErrors.mobile =
      "Enter a valid 10-digit Indian mobile number starting with 6–9.";
  }

  const strength = evaluatePasswordStrength(payload.password);
  if (!payload.password) {
    fieldErrors.password = "Please create a seller portal password.";
  } else if (!strength.checks.minLength) {
    fieldErrors.password = "Password must be at least 8 characters.";
  } else if (!strength.checks.hasLetter || !strength.checks.hasNumber) {
    fieldErrors.password =
      "Password must include at least one letter and one number.";
  }

  if (!payload.confirmPassword) {
    fieldErrors.confirmPassword = "Please confirm your password.";
  } else if (payload.confirmPassword !== payload.password) {
    fieldErrors.confirmPassword = "Passwords do not match.";
  }

  if (!payload.businessAddress.trim() || payload.businessAddress.trim().length < 5) {
    fieldErrors.businessAddress = "Please enter your registered business address.";
  }

  if (!payload.state.trim()) {
    fieldErrors.state = "Please select or enter your state.";
  }

  if (!payload.city.trim()) {
    fieldErrors.city = "Please enter your city.";
  }

  if (!isValidIndianPinCode(payload.pinCode)) {
    fieldErrors.pinCode = "Enter a valid 6-digit Indian PIN code.";
  }

  if (!payload.acceptTerms) {
    fieldErrors.acceptTerms =
      "Please accept the LAKZO Seller Agreement and Marketplace Terms.";
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

export function validateSellerLogin(payload: {
  identifier: string;
  password: string;
}): ValidationResult<"identifier" | "password"> {
  const fieldErrors: Partial<Record<"identifier" | "password", string>> = {};
  if (!payload.identifier.trim() || !isValidEmailOrMobile(payload.identifier)) {
    fieldErrors.identifier =
      "Enter your registered seller email or 10-digit mobile number.";
  }
  if (!payload.password || payload.password.length < 8) {
    fieldErrors.password = "Enter a password of at least 8 characters.";
  }
  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

export function validateOnboardingStep(
  step: 1 | 2 | 3 | 4 | 5,
  data: SellerOnboardingStepData,
  taxMemory: SellerOnboardingTaxMemory
): ValidationResult<string> {
  const fieldErrors: Record<string, string> = {};

  if (step === 1) {
    if (!data.ownerFullName.trim() || data.ownerFullName.trim().length < 2) {
      fieldErrors.ownerFullName = "Please enter your full legal name.";
    }
    if (!isValidEmail(data.ownerEmail)) {
      fieldErrors.ownerEmail = "Please enter a valid contact email.";
    }
    if (!isValidIndianMobile(data.ownerMobile)) {
      fieldErrors.ownerMobile =
        "Enter a valid 10-digit Indian mobile number starting with 6–9.";
    }
  }

  if (step === 2) {
    if (!data.businessName.trim() || data.businessName.trim().length < 2) {
      fieldErrors.businessName = "Please enter your registered business name.";
    }
  }

  if (step === 3) {
    if (!data.businessAddress.trim() || data.businessAddress.trim().length < 5) {
      fieldErrors.businessAddress = "Please enter the full business address.";
    }
    if (!data.city.trim()) {
      fieldErrors.city = "Please enter city.";
    }
    if (!data.state.trim()) {
      fieldErrors.state = "Please enter state.";
    }
    if (!isValidIndianPinCode(data.pinCode)) {
      fieldErrors.pinCode = "Enter a valid 6-digit Indian PIN code.";
    }
  }

  if (step === 4) {
    if (!isValidPan(taxMemory.panNumber)) {
      fieldErrors.panNumber =
        "Enter a valid 10-character PAN format (e.g. AABCA1234D).";
    }
    if (taxMemory.gstRegistered && !isValidGstin(taxMemory.gstin)) {
      fieldErrors.gstin =
        "Enter a valid 15-character GSTIN (e.g. 27AABCA1234D1Z5).";
    }
    if (!taxMemory.businessRegNumber.trim()) {
      fieldErrors.businessRegNumber =
        "Enter your shop establishment, Udyam, or incorporation reference.";
    }
  }

  if (step === 5) {
    if (taxMemory.documents.length === 0) {
      fieldErrors.documents =
        "Attach at least one sample verification document placeholder to preview submission.";
    }
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

export function validateStoreProfile(
  profile: SellerStoreProfile
): ValidationResult<
  | "storeName"
  | "description"
  | "businessAddress"
  | "city"
  | "state"
  | "pinCode"
  | "contactEmail"
  | "contactPhone"
> {
  const fieldErrors: Partial<
    Record<
      | "storeName"
      | "description"
      | "businessAddress"
      | "city"
      | "state"
      | "pinCode"
      | "contactEmail"
      | "contactPhone",
      string
    >
  > = {};

  if (!profile.storeName.trim() || profile.storeName.trim().length < 2) {
    fieldErrors.storeName = "Store name must be at least 2 characters.";
  }
  if (!profile.description.trim() || profile.description.trim().length < 15) {
    fieldErrors.description =
      "Store description must be at least 15 characters.";
  }
  if (!profile.businessAddress.trim()) {
    fieldErrors.businessAddress = "Business address is required.";
  }
  if (!profile.city.trim()) {
    fieldErrors.city = "City is required.";
  }
  if (!profile.state.trim()) {
    fieldErrors.state = "State is required.";
  }
  if (!isValidIndianPinCode(profile.pinCode)) {
    fieldErrors.pinCode = "Enter a valid 6-digit Indian PIN code.";
  }
  if (!isValidEmail(profile.contactEmail)) {
    fieldErrors.contactEmail = "Enter a valid support email address.";
  }
  if (!isValidIndianMobile(profile.contactPhone)) {
    fieldErrors.contactPhone =
      "Enter a valid 10-digit Indian mobile number starting with 6–9.";
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

export function computeProductTotalStock(
  variants: readonly SellerProductVariant[],
  baseStock: number
): number {
  if (variants.length === 0) {
    return Math.max(0, Math.floor(baseStock));
  }
  return variants.reduce((sum, item) => sum + Math.max(0, item.stock), 0);
}

export type SellerProductInput = Omit<
  SellerProductRecord,
  "id" | "updatedAt" | "unitsSoldDemo"
>;

export function validateSellerProduct(
  product: SellerProductInput
): ValidationResult<string> {
  const fieldErrors: Record<string, string> = {};

  if (!product.name.trim() || product.name.trim().length < 3) {
    fieldErrors.name = "Product name must be at least 3 characters.";
  }
  if (!product.description.trim() || product.description.trim().length < 15) {
    fieldErrors.description =
      "Provide a clear description of at least 15 characters.";
  }
  if (!product.subCategory.trim()) {
    fieldErrors.subCategory = "Select a subcategory.";
  }
  if (!product.brand.trim()) {
    fieldErrors.brand = "Enter the brand or label name.";
  }
  if (!Number.isFinite(product.sellingPriceInr) || product.sellingPriceInr <= 0) {
    fieldErrors.sellingPriceInr = "Selling price must be greater than ₹0.";
  }
  if (
    product.originalPriceInr !== undefined &&
    product.originalPriceInr > 0 &&
    product.originalPriceInr < product.sellingPriceInr
  ) {
    fieldErrors.originalPriceInr =
      "Original MRP must be greater than or equal to selling price.";
  }
  if (!product.sku.trim()) {
    fieldErrors.sku = "Base SKU is required.";
  }
  if (product.images.length === 0 || !product.images[0]?.trim()) {
    fieldErrors.images = "Provide at least one product image path or URL.";
  }
  if (!Number.isFinite(product.stockQuantity) || product.stockQuantity < 0) {
    fieldErrors.stockQuantity = "Stock quantity cannot be negative.";
  }

  for (const variant of product.variants) {
    if (!variant.sku.trim()) {
      fieldErrors.variants = "Every variant must have a unique SKU.";
      break;
    }
    if (!Number.isFinite(variant.stock) || variant.stock < 0) {
      fieldErrors.variants = "Variant stock cannot be negative.";
      break;
    }
    if (!Number.isFinite(variant.priceInr) || variant.priceInr <= 0) {
      fieldErrors.variants = "Variant price must be greater than ₹0.";
      break;
    }
    if (
      product.category === "fashion" &&
      (!variant.size?.trim() || !variant.color?.trim())
    ) {
      fieldErrors.variants =
        "Fashion variants require both Size and Colour.";
      break;
    }
    if (
      product.category === "beauty" &&
      !variant.shade?.trim() &&
      !variant.volume?.trim() &&
      !variant.variantLabel?.trim()
    ) {
      fieldErrors.variants =
        "Beauty variants require at least Shade, Volume, or Product Variant.";
      break;
    }
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

export interface SellerEarningsSummary {
  grossSalesInr: number;
  marketplaceCommissionInr: number;
  refundDeductionsInr: number;
  netEarningsInr: number;
  totalPaidInr: number;
  pendingPayoutsInr: number;
  availableBalanceInr: number;
}

export function calculateSellerEarnings(
  subOrders: readonly SellerSubOrder[],
  payouts: readonly SellerPayoutRecord[],
  commissionConfig: SellerCommissionConfig
): SellerEarningsSummary {
  let grossSalesInr = 0;
  let marketplaceCommissionInr = 0;
  let refundDeductionsInr = 0;

  for (const order of subOrders) {
    if (order.orderStatus === "Cancelled") {
      continue;
    }

    grossSalesInr += order.grossTotalInr;

    if (
      order.orderStatus === "Returned" ||
      order.paymentStatus === "Refunded (Demo)"
    ) {
      refundDeductionsInr += order.grossTotalInr;
      continue;
    }

    const rate =
      order.category === "beauty"
        ? commissionConfig.beautyRatePercent
        : commissionConfig.fashionRatePercent;
    marketplaceCommissionInr += Math.round((order.grossTotalInr * rate) / 100);
  }

  const netEarningsInr = Math.max(
    0,
    grossSalesInr - marketplaceCommissionInr - refundDeductionsInr
  );

  const totalPaidInr = payouts
    .filter((p) => p.status === "Paid")
    .reduce((sum, p) => sum + p.amountInr, 0);

  const pendingPayoutsInr = payouts
    .filter((p) => p.status === "Pending" || p.status === "Processing")
    .reduce((sum, p) => sum + p.amountInr, 0);

  const availableBalanceInr = Math.max(
    0,
    netEarningsInr - totalPaidInr - pendingPayoutsInr
  );

  return {
    grossSalesInr,
    marketplaceCommissionInr,
    refundDeductionsInr,
    netEarningsInr,
    totalPaidInr,
    pendingPayoutsInr,
    availableBalanceInr,
  };
}
