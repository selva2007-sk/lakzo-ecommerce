import type {
  ProductGalleryImage,
  ProductItem,
  ProductSellerInfo,
  ProductSpecification,
  ProductVariantOption,
} from "@/types/catalog";

const SAMPLE_SELLER_MAP: Record<string, ProductSellerInfo> = {
  "AURA ATELIER": {
    name: "AURA ATELIER",
    city: "Mumbai, Maharashtra",
    dispatchWindow: "Dispatches within 24–48 hours",
    isVerified: true,
    isSampleData: true,
  },
  "KALA STUDIO": {
    name: "KALA STUDIO",
    city: "New Delhi, Delhi",
    dispatchWindow: "Dispatches within 24 hours",
    isVerified: true,
    isSampleData: true,
  },
  "VANA BOTANICALS": {
    name: "VANA BOTANICALS",
    city: "Bengaluru, Karnataka",
    dispatchWindow: "Dispatches within 24 hours",
    isVerified: true,
    isSampleData: true,
  },
  "NOOR LEATHERWORKS": {
    name: "NOOR LEATHERWORKS",
    city: "Jaipur, Rajasthan",
    dispatchWindow: "Dispatches within 2–3 business days",
    isVerified: true,
    isSampleData: true,
  },
  "SOMA KIDS": {
    name: "SOMA KIDS",
    city: "Coimbatore, Tamil Nadu",
    dispatchWindow: "Dispatches within 24–48 hours",
    isVerified: true,
    isSampleData: true,
  },
  "TARANG COLLECTIVE": {
    name: "TARANG COLLECTIVE",
    city: "Ahmedabad, Gujarat",
    dispatchWindow: "Dispatches within 24–48 hours",
    isVerified: true,
    isSampleData: true,
  },
  "MINIMAL LABS": {
    name: "MINIMAL LABS",
    city: "Hyderabad, Telangana",
    dispatchWindow: "Dispatches within 24 hours",
    isVerified: true,
    isSampleData: true,
  },
};

export function resolveGalleryImages(
  product: ProductItem
): readonly ProductGalleryImage[] {
  if (product.galleryImages && product.galleryImages.length > 0) {
    return product.galleryImages;
  }

  const secondarySrc =
    product.category === "beauty"
      ? "/images/prod-cleanser.jpg"
      : product.category === "kids"
        ? "/images/prod-kids-knit.jpg"
        : "/images/cat-fashion.jpg";

  const detailSrc =
    product.category === "beauty"
      ? "/images/promo-campaign.jpg"
      : "/images/hero-campaign.jpg";

  const images: ProductGalleryImage[] = [
    { src: product.imageSrc, alt: product.imageAlt, caption: "Studio Front" },
  ];

  if (secondarySrc !== product.imageSrc) {
    images.push({
      src: secondarySrc,
      alt: `${product.name} alternate studio view`,
      caption: "Collection View",
    });
  }

  if (detailSrc !== product.imageSrc) {
    images.push({
      src: detailSrc,
      alt: `${product.name} editorial styling view`,
      caption: "Editorial Look",
    });
  }

  return images;
}

export function resolveVariantOptions(
  product: ProductItem
): readonly ProductVariantOption[] {
  if (product.variantOptions && product.variantOptions.length > 0) {
    return product.variantOptions;
  }

  const baseSku =
    product.sku ?? `LKZ-${product.id.replace("prod-", "").toUpperCase()}`;

  if (!product.variants || product.variants.length === 0) {
    return [
      {
        label: "Standard",
        sku: baseSku,
        stock: product.inStock ? (product.stockCount ?? 8) : 0,
      },
    ];
  }

  return product.variants.map((label, idx) => ({
    label,
    sku: `${baseSku}-${label.replace(/\s+/g, "").toUpperCase()}`,
    stock: product.inStock ? Math.max(2, 10 - idx * 2) : 0,
  }));
}

export function resolveSpecifications(
  product: ProductItem
): readonly ProductSpecification[] {
  if (product.specifications && product.specifications.length > 0) {
    return product.specifications;
  }

  const specs: ProductSpecification[] = [
    { label: "Brand / Studio", value: product.sellerName },
    { label: "Department", value: product.category.toUpperCase() },
    { label: "Category", value: product.subCategory },
  ];

  if (product.colors && product.colors.length > 0) {
    specs.push({ label: "Colourways", value: product.colors.join(", ") });
  }
  if (product.productType) {
    specs.push({ label: "Product Type", value: product.productType });
  }
  if (product.skinTypes && product.skinTypes.length > 0) {
    specs.push({ label: "Suitable Skin Type", value: product.skinTypes.join(", ") });
  }
  if (product.details && product.details.length > 0) {
    specs.push({ label: "Material & Notes", value: product.details[0] });
  }

  return specs;
}

export function resolveSellerInfo(product: ProductItem): ProductSellerInfo {
  if (product.sellerInfo) {
    return product.sellerInfo;
  }
  return (
    SAMPLE_SELLER_MAP[product.sellerName] ?? {
      name: product.sellerName,
      city: "India",
      dispatchWindow: "Dispatches within 24–48 hours",
      isVerified: false,
      isSampleData: true,
    }
  );
}

export interface DeliveryEstimate {
  pinCode: string;
  available: boolean;
  headline: string;
  etaText: string;
  codText: string;
}

/**
 * Deterministic demo Indian PIN code delivery check.
 * Clearly labeled in UI as demo functionality until real courier API integration.
 */
export function evaluateDemoPinCode(rawPin: string): DeliveryEstimate | null {
  const trimmed = rawPin.trim();
  if (!/^[1-9][0-9]{5}$/.test(trimmed)) {
    return null;
  }

  const firstDigit = Number(trimmed[0]);
  if (trimmed === "999999") {
    return {
      pinCode: trimmed,
      available: false,
      headline: `Delivery currently unavailable for ${trimmed}`,
      etaText: "This PIN code is outside our demo serviceable zone.",
      codText: "Please try another 6-digit PIN code (e.g. 400001 or 110001).",
    };
  }

  const isMetroZone = firstDigit === 1 || firstDigit === 4 || firstDigit === 5 || firstDigit === 6;
  return {
    pinCode: trimmed,
    available: true,
    headline: `Delivery available to ${trimmed}`,
    etaText: isMetroZone
      ? "Estimated delivery in 2–4 business days."
      : "Estimated delivery in 4–6 business days.",
    codText: isMetroZone
      ? "Pay on Delivery & Prepaid available (Demo)"
      : "Prepaid shipping available (Demo)",
  };
}
