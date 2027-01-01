export type SellerBusinessType =
  | "Proprietorship"
  | "Partnership"
  | "LLP"
  | "Private Limited"
  | "Independent Label";

export type VerificationStatus =
  | "Not Submitted"
  | "Pending Review"
  | "Approved"
  | "Rejected"
  | "Additional Information Required";

export type StoreOperationalStatus = "Active" | "Paused" | "Vacation Mode";

export type StoreCategoryScope = "Fashion" | "Beauty" | "Fashion & Beauty";

export type SellerProductApprovalStatus =
  | "Draft"
  | "Pending Approval"
  | "Approved"
  | "Changes Requested"
  | "Rejected";

export type SellerProductDomain = "fashion" | "beauty";

export type SellerFashionSubCategory =
  | "Men"
  | "Women"
  | "Kids"
  | "Clothing"
  | "Footwear"
  | "Accessories";

export type SellerBeautySubCategory =
  | "Skincare"
  | "Makeup"
  | "Haircare"
  | "Personal care"
  | "Beauty accessories";

export type SellerGenderTarget = "Men" | "Women" | "Kids" | "Unisex";

export type SellerOrderStatus =
  | "Pending Acceptance"
  | "Accepted"
  | "Processing"
  | "Ready for Shipment"
  | "Shipped"
  | "Delivered"
  | "Cancellation Requested"
  | "Cancelled"
  | "Return Requested"
  | "Returned";

export type SellerPaymentStatus =
  | "Paid (Demo)"
  | "COD Pending (Demo)"
  | "Refunded (Demo)";

export type SellerPayoutStatus = "Pending" | "Processing" | "Paid" | "Failed";

export type SellerReviewStatus =
  | "Published (Demo)"
  | "Pending Moderation (Demo)"
  | "Replied (Demo)";

export interface SellerRegistrationPayload {
  fullName: string;
  businessName: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  businessType: SellerBusinessType;
  businessAddress: string;
  state: string;
  city: string;
  pinCode: string;
  acceptTerms: boolean;
}

export interface SellerDocumentPlaceholder {
  id: string;
  docType: "GST Certificate" | "Business PAN" | "Address Proof" | "Brand Authorization";
  fileName: string;
  fileSizeLabel: string;
  uploadedAt: string;
}

export interface SellerOnboardingTaxMemory {
  gstin: string;
  panNumber: string;
  businessRegNumber: string;
  gstRegistered: boolean;
  documents: SellerDocumentPlaceholder[];
}

export interface SellerOnboardingStepData {
  ownerFullName: string;
  ownerEmail: string;
  ownerMobile: string;
  businessName: string;
  businessType: SellerBusinessType;
  primaryCategory: StoreCategoryScope;
  businessAddress: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface SellerStoreProfile {
  sellerId: string;
  storeName: string;
  logoText: string;
  logoImageSrc: string;
  bannerImageSrc: string;
  description: string;
  businessAddress: string;
  city: string;
  state: string;
  pinCode: string;
  contactEmail: string;
  contactPhone: string;
  category: StoreCategoryScope;
  status: StoreOperationalStatus;
}

export interface SellerProductVariant {
  id: string;
  domain: SellerProductDomain;
  size?: string;
  color?: string;
  shade?: string;
  volume?: string;
  variantLabel?: string;
  sku: string;
  priceInr: number;
  stock: number;
}

export interface SellerProductSpecification {
  label: string;
  value: string;
}

export interface SellerProductRecord {
  id: string;
  name: string;
  description: string;
  category: SellerProductDomain;
  subCategory: string;
  brand: string;
  gender: SellerGenderTarget;
  sellingPriceInr: number;
  originalPriceInr?: number;
  sku: string;
  images: string[];
  variants: SellerProductVariant[];
  specifications: SellerProductSpecification[];
  stockQuantity: number;
  approvalStatus: SellerProductApprovalStatus;
  approvalNote?: string;
  updatedAt: string;
  unitsSoldDemo: number;
}

export interface SellerSubOrder {
  subOrderId: string;
  parentOrderId: string;
  isMultiSellerOrder: boolean;
  otherSellersCount: number;
  orderDate: string;
  productId: string;
  productName: string;
  category: SellerProductDomain;
  variantSummary: string;
  sku: string;
  quantity: number;
  unitPriceInr: number;
  grossTotalInr: number;
  maskedRecipientName: string;
  deliveryAreaLabel: string;
  paymentMethodLabel: string;
  paymentStatus: SellerPaymentStatus;
  orderStatus: SellerOrderStatus;
  trackingCarrier?: string;
  trackingNumber?: string;
  customerRequestReason?: string;
}

export interface SellerCommissionConfig {
  fashionRatePercent: number;
  beautyRatePercent: number;
  policyLabel: string;
}

export interface SellerPayoutRecord {
  id: string;
  amountInr: number;
  date: string;
  status: SellerPayoutStatus;
  paymentReference?: string;
  cycleLabel: string;
  maskedDestination: string;
}

export interface SellerReviewRecord {
  id: string;
  productId: string;
  productName: string;
  placeholderCustomerLabel: string;
  reviewText: string;
  reviewDate: string;
  status: SellerReviewStatus;
  sellerReply?: string;
  repliedAt?: string;
}

export interface SellerNotificationItem {
  id: string;
  title: string;
  detail: string;
  timestamp: string;
  category: "Order" | "Inventory" | "Verification" | "Payout";
  read: boolean;
}

export interface SellerSalesDataPoint {
  period: string;
  salesInr: number;
  ordersCount: number;
}

export interface SellerNotificationSettings {
  newOrderAlerts: boolean;
  lowStockAlerts: boolean;
  returnRequestAlerts: boolean;
  payoutStatusAlerts: boolean;
}

export interface SellerSettingsState {
  lowStockThreshold: number;
  autoConfirmPrepaidDemo: boolean;
  vacationAutoReply: boolean;
  twoFactorPromptEnabled: boolean;
  notifications: SellerNotificationSettings;
}

export interface SellerAccountState {
  storeProfile: SellerStoreProfile;
  verificationStatus: VerificationStatus;
  verificationNote: string;
  onboardingStepData: SellerOnboardingStepData;
  products: SellerProductRecord[];
  subOrders: SellerSubOrder[];
  payouts: SellerPayoutRecord[];
  reviews: SellerReviewRecord[];
  notifications: SellerNotificationItem[];
  commissionConfig: SellerCommissionConfig;
  settings: SellerSettingsState;
}
