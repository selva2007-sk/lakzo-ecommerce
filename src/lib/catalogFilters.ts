import { calculateDiscountPercent } from "@/lib/format";
import type {
  CategorySlug,
  PriceRangeBucket,
  ProductFilterState,
  ProductGender,
  ProductItem,
  ProductSortOption,
} from "@/types/catalog";

export const INITIAL_FILTER_STATE: ProductFilterState = {
  subCategories: [],
  genders: [],
  sizes: [],
  colors: [],
  brands: [],
  skinTypes: [],
  productTypes: [],
  priceRangeId: null,
  minDiscountPercent: null,
};

export const SORT_OPTIONS: readonly {
  value: ProductSortOption;
  label: string;
}[] = [
  { value: "recommended", label: "Recommended" },
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "discount-desc", label: "Discount: High to Low" },
];

export const APPAREL_PRICE_RANGES: readonly PriceRangeBucket[] = [
  { id: "under-2000", label: "Under ₹2,000", minInr: 0, maxInr: 1999 },
  { id: "2000-4000", label: "₹2,000 – ₹4,000", minInr: 2000, maxInr: 4000 },
  { id: "4000-6000", label: "₹4,001 – ₹6,000", minInr: 4001, maxInr: 6000 },
  { id: "above-6000", label: "Above ₹6,000", minInr: 6001, maxInr: null },
];

export const BEAUTY_PRICE_RANGES: readonly PriceRangeBucket[] = [
  { id: "under-1500", label: "Under ₹1,500", minInr: 0, maxInr: 1499 },
  { id: "1500-2000", label: "₹1,500 – ₹2,000", minInr: 1500, maxInr: 2000 },
  { id: "above-2000", label: "Above ₹2,000", minInr: 2001, maxInr: null },
];

export const DISCOUNT_THRESHOLDS: readonly { value: number; label: string }[] = [
  { value: 15, label: "15% & above" },
  { value: 20, label: "20% & above" },
  { value: 25, label: "25% & above" },
];

export interface AvailableFilterFacets {
  subCategories: readonly string[];
  genders: readonly ProductGender[];
  sizes: readonly string[];
  colors: readonly string[];
  brands: readonly string[];
  skinTypes: readonly string[];
  productTypes: readonly string[];
  priceRanges: readonly PriceRangeBucket[];
  discounts: readonly { value: number; label: string }[];
}

export function getDepartmentProducts(
  products: readonly ProductItem[],
  category: Exclude<CategorySlug, "all">
): readonly ProductItem[] {
  return products.filter(
    (product) =>
      product.category === category || product.tags.includes(category)
  );
}

function uniqueSorted(values: Iterable<string>): string[] {
  return Array.from(new Set(values)).sort((a, b) => a.localeCompare(b));
}

export function getPriceRangesForCategory(
  category: Exclude<CategorySlug, "all">
): readonly PriceRangeBucket[] {
  return category === "beauty" ? BEAUTY_PRICE_RANGES : APPAREL_PRICE_RANGES;
}

export function getAvailableFilterFacets(
  departmentProducts: readonly ProductItem[],
  category: Exclude<CategorySlug, "all">
): AvailableFilterFacets {
  const subCategories = uniqueSorted(
    departmentProducts.map((p) => p.subCategory)
  );
  const brands = uniqueSorted(departmentProducts.map((p) => p.sellerName));
  const colors = uniqueSorted(
    departmentProducts.flatMap((p) => p.colors ?? [])
  );
  const skinTypes = uniqueSorted(
    departmentProducts.flatMap((p) => p.skinTypes ?? [])
  );
  const productTypes = uniqueSorted(
    departmentProducts
      .map((p) => p.productType)
      .filter((v): v is string => Boolean(v))
  );

  // Preserve natural size order as encountered across products (XS..XL, UK 6..10, 3-4Y..10-11Y)
  const sizeSet = new Set<string>();
  if (category !== "beauty") {
    for (const product of departmentProducts) {
      for (const variant of product.variants ?? []) {
        sizeSet.add(variant);
      }
    }
  }

  const genderOrder: readonly ProductGender[] = [
    "women",
    "men",
    "unisex",
    "kids",
  ];
  const genderSet = new Set(
    departmentProducts
      .map((p) => p.gender)
      .filter((g): g is ProductGender => Boolean(g))
  );
  const genders =
    category === "fashion"
      ? genderOrder.filter((g) => genderSet.has(g))
      : [];

  return {
    subCategories,
    genders,
    sizes: Array.from(sizeSet),
    colors,
    brands,
    skinTypes,
    productTypes,
    priceRanges: getPriceRangesForCategory(category),
    discounts: DISCOUNT_THRESHOLDS,
  };
}

export function filterDepartmentProducts(
  departmentProducts: readonly ProductItem[],
  category: Exclude<CategorySlug, "all">,
  filters: ProductFilterState,
  searchQuery: string
): readonly ProductItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const priceBuckets = getPriceRangesForCategory(category);
  const selectedBucket = filters.priceRangeId
    ? priceBuckets.find((b) => b.id === filters.priceRangeId)
    : undefined;

  return departmentProducts.filter((product) => {
    if (normalizedQuery) {
      const matchesSearch =
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.sellerName.toLowerCase().includes(normalizedQuery) ||
        product.subCategory.toLowerCase().includes(normalizedQuery) ||
        (product.productType?.toLowerCase().includes(normalizedQuery) ?? false);
      if (!matchesSearch) return false;
    }

    if (
      filters.subCategories.length > 0 &&
      !filters.subCategories.includes(product.subCategory)
    ) {
      return false;
    }

    if (
      filters.genders.length > 0 &&
      (!product.gender || !filters.genders.includes(product.gender))
    ) {
      return false;
    }

    if (
      filters.sizes.length > 0 &&
      !filters.sizes.some((size) => product.variants?.includes(size))
    ) {
      return false;
    }

    if (
      filters.colors.length > 0 &&
      !filters.colors.some((color) => product.colors?.includes(color))
    ) {
      return false;
    }

    if (
      filters.brands.length > 0 &&
      !filters.brands.includes(product.sellerName)
    ) {
      return false;
    }

    if (
      filters.skinTypes.length > 0 &&
      !filters.skinTypes.some((skin) => product.skinTypes?.includes(skin))
    ) {
      return false;
    }

    if (
      filters.productTypes.length > 0 &&
      (!product.productType ||
        !filters.productTypes.includes(product.productType))
    ) {
      return false;
    }

    if (selectedBucket) {
      if (product.priceInr < selectedBucket.minInr) {
        return false;
      }
      if (
        selectedBucket.maxInr !== null &&
        product.priceInr > selectedBucket.maxInr
      ) {
        return false;
      }
    }

    if (filters.minDiscountPercent !== null) {
      const discount =
        calculateDiscountPercent(product.priceInr, product.originalPriceInr) ??
        0;
      if (discount < filters.minDiscountPercent) {
        return false;
      }
    }

    return true;
  });
}

export function sortProducts(
  products: readonly ProductItem[],
  sortBy: ProductSortOption
): readonly ProductItem[] {
  const copy = [...products];
  switch (sortBy) {
    case "recommended":
      return copy.sort((a, b) => a.recommendedRank - b.recommendedRank);
    case "newest":
      return copy.sort((a, b) => b.newestRank - a.newestRank);
    case "price-asc":
      return copy.sort((a, b) => a.priceInr - b.priceInr);
    case "price-desc":
      return copy.sort((a, b) => b.priceInr - a.priceInr);
    case "discount-desc":
      return copy.sort((a, b) => {
        const discountA =
          calculateDiscountPercent(a.priceInr, a.originalPriceInr) ?? 0;
        const discountB =
          calculateDiscountPercent(b.priceInr, b.originalPriceInr) ?? 0;
        if (discountB !== discountA) {
          return discountB - discountA;
        }
        return a.recommendedRank - b.recommendedRank;
      });
  }
}

export function countActiveFilters(filters: ProductFilterState): number {
  return (
    filters.subCategories.length +
    filters.genders.length +
    filters.sizes.length +
    filters.colors.length +
    filters.brands.length +
    filters.skinTypes.length +
    filters.productTypes.length +
    (filters.priceRangeId ? 1 : 0) +
    (filters.minDiscountPercent !== null ? 1 : 0)
  );
}
