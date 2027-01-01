export type CustomerGender =
  | "Female"
  | "Male"
  | "Non-binary"
  | "Prefer not to say"
  | "";

export type AddressType = "Home" | "Work" | "Other";

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled"
  | "Return Requested"
  | "Returned";

export type PaymentMethodId = "upi" | "card" | "netbanking" | "cod";

export type DemoPaymentStatus =
  | "Demo Verification Pending"
  | "Unpaid (COD Demo)"
  | "Demo Cancelled"
  | "Refunded (Demo)";

export interface CustomerProfile {
  fullName: string;
  email: string;
  mobile: string;
  gender: CustomerGender;
  dateOfBirth: string;
}

export interface CustomerAddress {
  id: string;
  fullName: string;
  mobile: string;
  pinCode: string;
  houseDetails: string;
  streetArea: string;
  landmark?: string;
  city: string;
  district: string;
  state: string;
  addressType: AddressType;
  isDefault: boolean;
}

export interface OrderLineItem {
  productId: string;
  slug: string;
  name: string;
  sellerName: string;
  imageSrc: string;
  quantity: number;
  priceInr: number;
  selectedVariant?: string;
  selectedColor?: string;
}

export interface CustomerOrder {
  id: string;
  orderDate: string;
  items: readonly OrderLineItem[];
  subtotalInr?: number;
  productDiscountInr?: number;
  couponCode?: string | null;
  couponDiscountInr?: number;
  deliveryFeeInr?: number;
  taxInr?: number;
  totalInr: number;
  paymentMethod: string;
  paymentMethodId?: PaymentMethodId;
  paymentStatus: DemoPaymentStatus;
  deliveryOptionLabel?: string;
  status: OrderStatus;
  shippingRecipient: string;
  shippingSummary: string;
  deliveryAddress?: CustomerAddress;
  isSampleData: true;
}

export interface NotificationPreferences {
  orderUpdates: boolean;
  promotionalEmails: boolean;
  restockAlerts: boolean;
  smsUpdates: boolean;
}

export interface SecurityPreferences {
  twoFactorDemoEnabled: boolean;
  loginAlertsEnabled: boolean;
}

export interface CustomerAccountState {
  profile: CustomerProfile;
  addresses: readonly CustomerAddress[];
  demoOrders: readonly CustomerOrder[];
  notifications: NotificationPreferences;
  security: SecurityPreferences;
  deletionRequested: boolean;
}
