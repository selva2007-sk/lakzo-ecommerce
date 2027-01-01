"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAccount } from "@/context/AccountContext";
import { useCheckout } from "@/context/CheckoutContext";
import { useStorefront } from "@/context/StorefrontContext";
import {
  validateAddressForm,
  type AddressFormValues,
} from "@/lib/accountValidation";
import { DEMO_COUPONS, evaluateDemoCoupon } from "@/lib/cartTotals";
import { formatINR } from "@/lib/format";
import type {
  AddressType,
  CustomerAddress,
  PaymentMethodId,
} from "@/types/account";
import { CheckoutProgress } from "./CheckoutProgress";

export interface CheckoutViewProps {
  initialStep?: 1 | 2 | 3 | 4;
}

const COD_ELIGIBLE_MAX_INR = 15_000;

const PAYMENT_OPTIONS: readonly {
  id: PaymentMethodId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: "upi",
    title: "UPI (Demo Selection)",
    subtitle: "Instant UPI app flow once payment gateway is integrated.",
  },
  {
    id: "card",
    title: "Credit / Debit Card (Demo Selection)",
    subtitle: "Secure card gateway flow without storing card details here.",
  },
  {
    id: "netbanking",
    title: "Net Banking (Demo Selection)",
    subtitle: "Indian bank redirect flow once payment gateway is integrated.",
  },
  {
    id: "cod",
    title: "Cash on Delivery (Demo Eligibility)",
    subtitle: "Available on demo orders up to ₹15,000.",
  },
];

const EMPTY_ADDRESS: AddressFormValues = {
  fullName: "",
  mobile: "",
  pinCode: "",
  houseDetails: "",
  streetArea: "",
  landmark: "",
  city: "",
  district: "",
  state: "",
  addressType: "Home",
  isDefault: false,
};

const ADDRESS_TYPES: readonly AddressType[] = ["Home", "Work", "Other"];

export function CheckoutView({ initialStep = 1 }: CheckoutViewProps) {
  const router = useRouter();
  const {
    addresses,
    addAddress,
    updateAddress,
    setDefaultAddress,
    createDemoOrder,
  } = useAccount();
  const {
    cartItems,
    cartTotals,
    applyDemoCoupon,
    clearCart,
  } = useStorefront();
  const {
    selectedAddressId,
    setSelectedAddressId,
    deliveryOptionId,
    paymentMethod,
    setPaymentMethod,
  } = useCheckout();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(initialStep);
  const [addressFormMode, setAddressFormMode] = useState<"closed" | "add" | "edit">("closed");
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressForm, setAddressForm] = useState<AddressFormValues>(EMPTY_ADDRESS);
  const [addressErrors, setAddressErrors] = useState<Record<string, string>>({});
  const [stepError, setStepError] = useState<string | null>(null);

  const [couponInput, setCouponInput] = useState(cartTotals.couponCode ?? "");
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  const selectedAddress =
    addresses.find((addr) => addr.id === selectedAddressId) ?? addresses[0];
  const isCodEligible = cartTotals.estimatedTotalInr <= COD_ELIGIBLE_MAX_INR;

  if (cartItems.length === 0) {
    return (
      <section className="w-full bg-[#FFFFFF] text-[#000000]">
        <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 lg:py-20">
          <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
            LAKZO Checkout
          </p>
          <h1 className="mt-2 text-2xl font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-3xl">
            Your Cart Is Empty
          </h1>
          <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-[#666666]">
            Add fashion or beauty pieces to your shopping bag before starting
            checkout.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/fashion"
              className="border border-[#000000] bg-[#000000] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
            >
              Explore Collections
            </Link>
            <Link
              href="/cart"
              className="border border-[#000000] bg-[#FFFFFF] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#000000] transition-colors hover:bg-[#F5F5F5]"
            >
              View Cart
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const openAddAddress = () => {
    setAddressFormMode("add");
    setEditingAddressId(null);
    setAddressForm(EMPTY_ADDRESS);
    setAddressErrors({});
  };

  const openEditAddress = (addr: CustomerAddress) => {
    setAddressFormMode("edit");
    setEditingAddressId(addr.id);
    setAddressForm({
      fullName: addr.fullName,
      mobile: addr.mobile,
      pinCode: addr.pinCode,
      houseDetails: addr.houseDetails,
      streetArea: addr.streetArea,
      landmark: addr.landmark ?? "",
      city: addr.city,
      district: addr.district,
      state: addr.state,
      addressType: addr.addressType,
      isDefault: addr.isDefault,
    });
    setAddressErrors({});
  };

  const handleSaveAddress = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateAddressForm(addressForm);
    if (!validation.isValid) {
      setAddressErrors(validation.fieldErrors as Record<string, string>);
      return;
    }

    const cleaned: AddressFormValues = {
      ...addressForm,
      fullName: addressForm.fullName.trim(),
      mobile: addressForm.mobile.trim(),
      pinCode: addressForm.pinCode.trim(),
      houseDetails: addressForm.houseDetails.trim(),
      streetArea: addressForm.streetArea.trim(),
      landmark: addressForm.landmark?.trim() || undefined,
      city: addressForm.city.trim(),
      district: addressForm.district.trim(),
      state: addressForm.state.trim(),
    };

    if (addressFormMode === "edit" && editingAddressId) {
      updateAddress(editingAddressId, cleaned);
      setSelectedAddressId(editingAddressId);
    } else {
      const created = addAddress(cleaned);
      setSelectedAddressId(created.id);
    }

    setAddressFormMode("closed");
    setEditingAddressId(null);
    setAddressErrors({});
    setStepError(null);
  };

  const handleApplyCoupon = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = couponInput.trim();
    if (!trimmed) {
      applyDemoCoupon(null);
      setCouponMessage(null);
      return;
    }
    const evaluation = evaluateDemoCoupon(
      trimmed,
      cartTotals.sellingSubtotalInr
    );
    if (!evaluation.valid) {
      setCouponMessage(evaluation.message);
      return;
    }
    applyDemoCoupon(trimmed);
    setCouponMessage(
      `${evaluation.rule?.code} applied — ${formatINR(evaluation.discountInr)} demo discount.`
    );
  };

  const handleNextFromAddress = () => {
    if (!selectedAddress) {
      setStepError("Please select or add a delivery address to continue.");
      return;
    }
    setStepError(null);
    setStep(2);
  };

  const handleNextFromPayment = () => {
    if (paymentMethod === "cod" && !isCodEligible) {
      setStepError(
        "Cash on Delivery is unavailable for demo orders above ₹15,000. Please choose another payment method."
      );
      return;
    }
    setStepError(null);
    setStep(4);
  };

  const handlePlaceDemoOrder = () => {
    if (!selectedAddress) {
      setStep(1);
      setStepError("Please select a delivery address before placing your demo order.");
      return;
    }
    if (paymentMethod === "cod" && !isCodEligible) {
      setStep(3);
      setStepError("Please choose an eligible payment method.");
      return;
    }

    const paymentOption =
      PAYMENT_OPTIONS.find((opt) => opt.id === paymentMethod) ??
      PAYMENT_OPTIONS[0];

    const createdOrder = createDemoOrder({
      items: cartItems.map((item) => ({
        productId: item.product.id,
        slug: item.product.slug,
        name: item.product.name,
        sellerName: item.product.sellerName,
        imageSrc: item.product.imageSrc,
        quantity: item.quantity,
        priceInr: item.product.priceInr,
        selectedVariant: item.selectedVariant,
        selectedColor: item.selectedColor,
      })),
      subtotalInr: cartTotals.mrpTotalInr,
      productDiscountInr: cartTotals.productDiscountInr,
      couponCode: cartTotals.couponCode,
      couponDiscountInr: cartTotals.couponDiscountInr,
      deliveryFeeInr: cartTotals.deliveryFeeInr,
      taxInr: cartTotals.taxInr,
      totalInr: cartTotals.estimatedTotalInr,
      paymentMethod: paymentOption.title,
      paymentMethodId: paymentMethod,
      paymentStatus:
        paymentMethod === "cod"
          ? "Unpaid (COD Demo)"
          : "Demo Verification Pending",
      deliveryOptionLabel: "Standard Delivery (3–5 Business Days · Demo)",
      status: "Pending",
      shippingRecipient: selectedAddress.fullName,
      shippingSummary: `${selectedAddress.houseDetails}, ${selectedAddress.streetArea}, ${selectedAddress.city}, ${selectedAddress.state} ${selectedAddress.pinCode}`,
      deliveryAddress: selectedAddress,
    });

    clearCart();
    router.push(`/order-success/${createdOrder.id}`);
  };

  return (
    <section className="w-full bg-[#FFFFFF] text-[#000000]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-14">
        <nav
          aria-label="Breadcrumb"
          className="text-[11px] uppercase tracking-[0.18em] text-[#666666]"
        >
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/" className="transition-colors hover:text-[#000000]">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/cart"
                className="transition-colors hover:text-[#000000]"
              >
                Cart
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-[#000000]">Checkout</li>
          </ol>
        </nav>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E5E5] pb-6">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.3em] text-[#666666]">
              LAKZO Checkout Demo
            </p>
            <h1 className="mt-2 text-2xl font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-3xl">
              Checkout
            </h1>
          </div>
          <span className="border border-[#E5E5E5] bg-[#FAFAFA] px-3 py-1.5 text-[10px] uppercase tracking-[0.14em] text-[#666666]">
            Demo Flow · No Real Payment Processed
          </span>
        </div>

        <div className="mt-6">
          <CheckoutProgress
            currentStep={step}
            onSelectStep={(targetStep) => {
              setStepError(null);
              setStep(targetStep);
            }}
          />
        </div>

        {stepError ? (
          <p
            role="alert"
            className="mt-6 border border-[#000000] bg-[#FAFAFA] p-3.5 text-xs text-[#000000]"
          >
            {stepError}
          </p>
        ) : null}

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Active Step Column */}
          <div className="space-y-6 lg:col-span-8">
            {/* STEP 1: DELIVERY ADDRESS */}
            {step === 1 ? (
              <div className="space-y-6 border border-[#E5E5E5] bg-[#FFFFFF] p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-4">
                  <h2 className="text-sm font-bold uppercase tracking-[0.18em]">
                    Step 1: Delivery Address
                  </h2>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={openAddAddress}
                    className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] transition-colors hover:bg-[#000000] hover:text-[#FFFFFF]"
                  >
                    Add New Address
                  </button>
                </div>

                {addresses.length === 0 && addressFormMode === "closed" ? (
                  <p className="text-xs text-[#666666]">
                    No saved addresses found. Click &ldquo;Add New Address&rdquo;
                    to enter your delivery details.
                  </p>
                ) : null}

                {addresses.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {addresses.map((addr) => {
                      const isSelected = selectedAddress?.id === addr.id;
                      return (
                        <div
                          key={addr.id}
                          className={`flex flex-col justify-between border p-4 transition-colors ${
                            isSelected
                              ? "border-[#000000] bg-[#FAFAFA]"
                              : "border-[#E5E5E5] bg-[#FFFFFF]"
                          }`}
                        >
                          <label className="flex cursor-pointer items-start gap-3">
                            <input
                              type="radio"
                              name="checkout-address"
                              checked={isSelected}
                              onChange={() => {
                                setSelectedAddressId(addr.id);
                                setStepError(null);
                              }}
                              className="mt-1 h-3.5 w-3.5 cursor-pointer accent-[#000000]"
                            />
                            <div className="min-w-0 flex-1 text-xs">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold text-[#000000]">
                                  {addr.fullName}
                                </span>
                                <span className="border border-[#D4D4D4] px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em]">
                                  {addr.addressType}
                                </span>
                                {addr.isDefault ? (
                                  <span className="bg-[#000000] px-1.5 py-0.5 text-[9px] uppercase tracking-[0.12em] text-[#FFFFFF]">
                                    Default
                                  </span>
                                ) : null}
                              </div>
                              <p className="mt-1.5 leading-relaxed text-[#666666]">
                                {addr.houseDetails}, {addr.streetArea}
                                {addr.landmark ? `, ${addr.landmark}` : ""}
                              </p>
                              <p className="text-[#666666]">
                                {addr.city}, {addr.district}, {addr.state} —{" "}
                                {addr.pinCode}
                              </p>
                              <p className="mt-1 text-[#666666]">
                                +91 {addr.mobile}
                              </p>
                            </div>
                          </label>

                          <div className="mt-4 flex flex-wrap gap-4 border-t border-[#E5E5E5] pt-3 text-[10px] font-medium uppercase tracking-[0.16em]">
                            <button
                              type="button"
                              onClick={() => openEditAddress(addr)}
                              className="cursor-pointer underline underline-offset-4"
                            >
                              Edit
                            </button>
                            {!addr.isDefault ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setDefaultAddress(addr.id);
                                  setSelectedAddressId(addr.id);
                                }}
                                className="cursor-pointer underline underline-offset-4"
                              >
                                Set as Default
                              </button>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}

                {addressFormMode !== "closed" ? (
                  <form
                    onSubmit={handleSaveAddress}
                    noValidate
                    aria-label="Checkout address form"
                    className="space-y-4 border border-[#000000] bg-[#FFFFFF] p-5"
                  >
                    <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
                      <h3 className="text-xs font-semibold uppercase tracking-[0.18em]">
                        {addressFormMode === "edit"
                          ? "Edit Delivery Address"
                          : "New Delivery Address"}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setAddressFormMode("closed")}
                        className="cursor-pointer text-xs text-[#666666] underline"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="co-fullname"
                          className="block text-[10px] font-medium uppercase tracking-[0.16em]"
                        >
                          Full Name
                        </label>
                        <input
                          id="co-fullname"
                          type="text"
                          value={addressForm.fullName}
                          onChange={(e) =>
                            setAddressForm((p) => ({
                              ...p,
                              fullName: e.target.value,
                            }))
                          }
                          className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
                        />
                        {addressErrors.fullName ? (
                          <p role="alert" className="mt-1 text-xs">
                            {addressErrors.fullName}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="co-mobile"
                          className="block text-[10px] font-medium uppercase tracking-[0.16em]"
                        >
                          Mobile Number
                        </label>
                        <input
                          id="co-mobile"
                          type="tel"
                          inputMode="numeric"
                          value={addressForm.mobile}
                          onChange={(e) =>
                            setAddressForm((p) => ({
                              ...p,
                              mobile: e.target.value,
                            }))
                          }
                          className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
                        />
                        {addressErrors.mobile ? (
                          <p role="alert" className="mt-1 text-xs">
                            {addressErrors.mobile}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="co-pincode"
                          className="block text-[10px] font-medium uppercase tracking-[0.16em]"
                        >
                          PIN Code
                        </label>
                        <input
                          id="co-pincode"
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={addressForm.pinCode}
                          onChange={(e) =>
                            setAddressForm((p) => ({
                              ...p,
                              pinCode: e.target.value
                                .replace(/\D/g, "")
                                .slice(0, 6),
                            }))
                          }
                          className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
                        />
                        {addressErrors.pinCode ? (
                          <p role="alert" className="mt-1 text-xs">
                            {addressErrors.pinCode}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="co-house"
                          className="block text-[10px] font-medium uppercase tracking-[0.16em]"
                        >
                          House / Building
                        </label>
                        <input
                          id="co-house"
                          type="text"
                          value={addressForm.houseDetails}
                          onChange={(e) =>
                            setAddressForm((p) => ({
                              ...p,
                              houseDetails: e.target.value,
                            }))
                          }
                          className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
                        />
                        {addressErrors.houseDetails ? (
                          <p role="alert" className="mt-1 text-xs">
                            {addressErrors.houseDetails}
                          </p>
                        ) : null}
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="co-street"
                          className="block text-[10px] font-medium uppercase tracking-[0.16em]"
                        >
                          Street / Area
                        </label>
                        <input
                          id="co-street"
                          type="text"
                          value={addressForm.streetArea}
                          onChange={(e) =>
                            setAddressForm((p) => ({
                              ...p,
                              streetArea: e.target.value,
                            }))
                          }
                          className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
                        />
                        {addressErrors.streetArea ? (
                          <p role="alert" className="mt-1 text-xs">
                            {addressErrors.streetArea}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="co-landmark"
                          className="block text-[10px] font-medium uppercase tracking-[0.16em]"
                        >
                          Landmark (Optional)
                        </label>
                        <input
                          id="co-landmark"
                          type="text"
                          value={addressForm.landmark ?? ""}
                          onChange={(e) =>
                            setAddressForm((p) => ({
                              ...p,
                              landmark: e.target.value,
                            }))
                          }
                          className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="co-city"
                          className="block text-[10px] font-medium uppercase tracking-[0.16em]"
                        >
                          City
                        </label>
                        <input
                          id="co-city"
                          type="text"
                          value={addressForm.city}
                          onChange={(e) =>
                            setAddressForm((p) => ({
                              ...p,
                              city: e.target.value,
                            }))
                          }
                          className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
                        />
                        {addressErrors.city ? (
                          <p role="alert" className="mt-1 text-xs">
                            {addressErrors.city}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="co-district"
                          className="block text-[10px] font-medium uppercase tracking-[0.16em]"
                        >
                          District
                        </label>
                        <input
                          id="co-district"
                          type="text"
                          value={addressForm.district}
                          onChange={(e) =>
                            setAddressForm((p) => ({
                              ...p,
                              district: e.target.value,
                            }))
                          }
                          className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
                        />
                        {addressErrors.district ? (
                          <p role="alert" className="mt-1 text-xs">
                            {addressErrors.district}
                          </p>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="co-state"
                          className="block text-[10px] font-medium uppercase tracking-[0.16em]"
                        >
                          State
                        </label>
                        <input
                          id="co-state"
                          type="text"
                          value={addressForm.state}
                          onChange={(e) =>
                            setAddressForm((p) => ({
                              ...p,
                              state: e.target.value,
                            }))
                          }
                          className="mt-1 w-full border border-[#D4D4D4] px-3 py-2 text-xs focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
                        />
                        {addressErrors.state ? (
                          <p role="alert" className="mt-1 text-xs">
                            {addressErrors.state}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {ADDRESS_TYPES.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() =>
                            setAddressForm((p) => ({ ...p, addressType: type }))
                          }
                          className={`cursor-pointer border px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] ${
                            addressForm.addressType === type
                              ? "border-[#000000] bg-[#000000] text-[#FFFFFF]"
                              : "border-[#D4D4D4] bg-[#FFFFFF] text-[#000000]"
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>

                    <button
                      type="submit"
                      className="cursor-pointer border border-[#000000] bg-[#000000] px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#FFFFFF]"
                    >
                      Save Address
                    </button>
                  </form>
                ) : null}

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleNextFromAddress}
                    className="cursor-pointer border border-[#000000] bg-[#000000] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
                  >
                    Continue to Delivery Options
                  </button>
                </div>
              </div>
            ) : null}

            {/* STEP 2: DELIVERY OPTIONS */}
            {step === 2 ? (
              <div className="space-y-6 border border-[#E5E5E5] bg-[#FFFFFF] p-6">
                <h2 className="border-b border-[#E5E5E5] pb-4 text-sm font-bold uppercase tracking-[0.18em]">
                  Step 2: Delivery Options
                </h2>

                <label className="flex cursor-pointer items-start gap-3 border border-[#000000] bg-[#FAFAFA] p-4">
                  <input
                    type="radio"
                    name="delivery-option"
                    checked={deliveryOptionId === "standard"}
                    readOnly
                    className="mt-1 h-3.5 w-3.5 accent-[#000000]"
                  />
                  <div className="flex-1 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold uppercase tracking-[0.14em] text-[#000000]">
                        Standard Delivery (Demo Estimate)
                      </span>
                      <span className="font-semibold text-[#000000]">
                        ₹0 (Demo)
                      </span>
                    </div>
                    <p className="mt-1.5 text-[#666666]">
                      Estimated Delivery Date: 3–5 business days from dispatch
                      (sample estimate).
                    </p>
                    <p className="mt-1 text-[11px] text-[#666666]">
                      Shipping availability for{" "}
                      {selectedAddress
                        ? `${selectedAddress.city} (${selectedAddress.pinCode})`
                        : "selected address"}{" "}
                      is a demo placeholder until a live courier API is
                      connected.
                    </p>
                  </div>
                </label>

                <div className="flex flex-wrap justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="cursor-pointer border border-[#000000] bg-[#000000] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
                  >
                    Continue to Payment Method
                  </button>
                </div>
              </div>
            ) : null}

            {/* STEP 3: PAYMENT METHOD */}
            {step === 3 ? (
              <div className="space-y-6 border border-[#E5E5E5] bg-[#FFFFFF] p-6">
                <h2 className="border-b border-[#E5E5E5] pb-4 text-sm font-bold uppercase tracking-[0.18em]">
                  Step 3: Payment Method Selection
                </h2>

                <p className="border border-[#E5E5E5] bg-[#FAFAFA] p-3.5 text-xs leading-relaxed text-[#666666]">
                  Payment gateway integration is not active yet. Select your
                  preferred payment mode for this demo order—no card numbers,
                  CVVs, UPI PINs, or banking passwords are collected or stored.
                </p>

                <div className="space-y-3">
                  {PAYMENT_OPTIONS.map((option) => {
                    const isCodBlocked =
                      option.id === "cod" && !isCodEligible;
                    const selected = paymentMethod === option.id;

                    return (
                      <label
                        key={option.id}
                        className={`flex items-start gap-3 border p-4 transition-colors ${
                          isCodBlocked
                            ? "cursor-not-allowed border-[#E5E5E5] bg-[#F5F5F5] opacity-65"
                            : selected
                              ? "cursor-pointer border-[#000000] bg-[#FAFAFA]"
                              : "cursor-pointer border-[#E5E5E5] bg-[#FFFFFF] hover:border-[#000000]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment-method"
                          disabled={isCodBlocked}
                          checked={selected}
                          onChange={() => {
                            setPaymentMethod(option.id);
                            setStepError(null);
                          }}
                          className="mt-1 h-3.5 w-3.5 accent-[#000000]"
                        />
                        <div className="text-xs">
                          <p className="font-semibold uppercase tracking-[0.14em] text-[#000000]">
                            {option.title}
                          </p>
                          <p className="mt-1 text-[#666666]">
                            {isCodBlocked
                              ? "Ineligible for demo orders above ₹15,000."
                              : option.subtitle}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>

                <div className="flex flex-wrap justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleNextFromPayment}
                    className="cursor-pointer border border-[#000000] bg-[#000000] px-7 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
                  >
                    Continue to Order Review
                  </button>
                </div>
              </div>
            ) : null}

            {/* STEP 4: ORDER REVIEW */}
            {step === 4 ? (
              <div className="space-y-6 border border-[#E5E5E5] bg-[#FFFFFF] p-6">
                <h2 className="border-b border-[#E5E5E5] pb-4 text-sm font-bold uppercase tracking-[0.18em]">
                  Step 4: Order Review
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="border border-[#E5E5E5] p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold uppercase tracking-[0.14em]">
                        Delivery Address
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="cursor-pointer underline"
                      >
                        Change
                      </button>
                    </div>
                    {selectedAddress ? (
                      <div className="mt-2 space-y-0.5 text-[#666666]">
                        <p className="font-medium text-[#000000]">
                          {selectedAddress.fullName}
                        </p>
                        <p>
                          {selectedAddress.houseDetails},{" "}
                          {selectedAddress.streetArea}
                        </p>
                        <p>
                          {selectedAddress.city}, {selectedAddress.state} —{" "}
                          {selectedAddress.pinCode}
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <div className="border border-[#E5E5E5] p-4 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold uppercase tracking-[0.14em]">
                        Payment &amp; Delivery
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="cursor-pointer underline"
                      >
                        Change
                      </button>
                    </div>
                    <p className="mt-2 font-medium text-[#000000]">
                      {
                        PAYMENT_OPTIONS.find((p) => p.id === paymentMethod)
                          ?.title
                      }
                    </p>
                    <p className="mt-1 text-[#666666]">
                      Standard Delivery (Demo Estimate: 3–5 business days)
                    </p>
                  </div>
                </div>

                <ul className="divide-y divide-[#E5E5E5] border border-[#E5E5E5]">
                  {cartItems.map((item) => {
                    const variantText = [
                      item.selectedColor,
                      item.selectedVariant,
                    ]
                      .filter(Boolean)
                      .join(" · ");
                    return (
                      <li
                        key={item.id}
                        className="flex items-center gap-4 p-4"
                      >
                        <div className="relative h-20 w-16 shrink-0 border border-[#E5E5E5] bg-[#F5F5F5]">
                          <Image
                            src={item.product.imageSrc}
                            alt={item.product.imageAlt}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1 text-xs">
                          <p className="text-[10px] uppercase tracking-[0.14em] text-[#666666]">
                            {item.product.sellerName}
                          </p>
                          <p className="mt-0.5 font-semibold text-[#000000]">
                            {item.product.name}
                          </p>
                          <p className="mt-0.5 text-[#666666]">
                            Qty: {item.quantity}
                            {variantText ? ` · ${variantText}` : ""}
                          </p>
                        </div>
                        <p className="text-xs font-semibold text-[#000000]">
                          {formatINR(item.product.priceInr * item.quantity)}
                        </p>
                      </li>
                    );
                  })}
                </ul>

                <p className="border border-[#000000] bg-[#FAFAFA] p-3.5 text-xs leading-relaxed text-[#000000]">
                  Demo Order Notice: Placing this order creates a sample order
                  record locally and clears your demo cart. No real payment or
                  shipment is executed.
                </p>

                <div className="flex flex-wrap justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-6 py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-[#000000]"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handlePlaceDemoOrder}
                    className="cursor-pointer border border-[#000000] bg-[#000000] px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#FFFFFF] transition-colors hover:bg-[#FFFFFF] hover:text-[#000000]"
                  >
                    Place Demo Order
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Right Column: Order Totals & Demo Coupons */}
          <aside
            aria-label="Checkout summary"
            className="border border-[#000000] bg-[#FFFFFF] p-6 lg:sticky lg:top-24 lg:col-span-4"
          >
            <h2 className="border-b border-[#E5E5E5] pb-4 text-xs font-semibold uppercase tracking-[0.22em]">
              Price Breakdown (Demo)
            </h2>

            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <dt className="text-[#666666]">
                  Subtotal ({cartTotals.itemCount} items)
                </dt>
                <dd className="font-medium text-[#000000]">
                  {formatINR(cartTotals.mrpTotalInr)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#666666]">Product Discount</dt>
                <dd className="font-medium text-[#000000]">
                  {cartTotals.productDiscountInr > 0
                    ? `-${formatINR(cartTotals.productDiscountInr)}`
                    : formatINR(0)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#666666]">Demo Coupon Discount</dt>
                <dd className="font-medium text-[#000000]">
                  {cartTotals.couponDiscountInr > 0
                    ? `-${formatINR(cartTotals.couponDiscountInr)}`
                    : formatINR(0)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#666666]">Delivery Fee (Demo)</dt>
                <dd className="text-[#000000]">
                  {formatINR(cartTotals.deliveryFeeInr)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#666666]">Configured Taxes (Demo)</dt>
                <dd className="text-[#000000]">
                  {formatINR(cartTotals.taxInr)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#E5E5E5] pt-4 text-sm font-bold text-[#000000]">
                <dt className="uppercase tracking-[0.14em]">Final Total</dt>
                <dd>{formatINR(cartTotals.estimatedTotalInr)}</dd>
              </div>
            </dl>

            {/* Demo Coupon Input */}
            <form onSubmit={handleApplyCoupon} className="mt-6 space-y-2">
              <label
                htmlFor="checkout-coupon"
                className="block text-[10px] font-medium uppercase tracking-[0.18em] text-[#666666]"
              >
                Apply Demo Coupon
              </label>
              <div className="flex gap-2">
                <input
                  id="checkout-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value);
                    if (couponMessage) setCouponMessage(null);
                  }}
                  placeholder="WELCOME10 or LAKZO20"
                  className="min-w-0 flex-1 border border-[#D4D4D4] px-3 py-2 text-xs uppercase focus:border-[#000000] focus:outline-2 focus:outline-[#000000]"
                />
                <button
                  type="submit"
                  className="cursor-pointer border border-[#000000] bg-[#FFFFFF] px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF]"
                >
                  Apply
                </button>
              </div>
              {couponMessage ? (
                <p role="status" className="text-[11px] text-[#000000]">
                  {couponMessage}
                </p>
              ) : null}

              <div className="space-y-1 pt-1 text-[10px] text-[#666666]">
                {DEMO_COUPONS.slice(0, 2).map((c) => (
                  <p key={c.code}>
                    <span className="font-semibold text-[#000000]">
                      {c.code}
                    </span>
                    : {c.description}
                  </p>
                ))}
              </div>
            </form>

            <p className="mt-4 border border-[#E5E5E5] bg-[#FAFAFA] p-3 text-[10px] leading-relaxed text-[#666666]">
              Demonstration totals only. Actual shipping charges and taxes will
              be calculated by backend services.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
