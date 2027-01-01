export type CategorySlug =
  | "all"
  | "men"
  | "women"
  | "kids"
  | "fashion"
  | "beauty";

export type ProductSortOption =
  | "recommended"
  | "newest"
  | "price-asc"
  | "price-desc"
  | "discount-desc";

export type ProductGender = "women" | "men" | "kids" | "unisex";

export interface AnnouncementItem {
  id: string;
  text: string;
  ctaLabel?: string;
  targetCategory?: CategorySlug;
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  category: CategorySlug;
}

export interface CategoryCardItem {
  id: string;
  slug: Exclude<CategorySlug, "all">;
  name: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  href: string;
}

export interface ProductGalleryImage {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProductVariantOption {
  label: string;
  sku: string;
  stock: number;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface ProductIngredientsAndUsage {
  ingredients?: readonly string[];
  usageSteps?: readonly string[];
  note?: string;
}

export interface ProductSellerInfo {
  name: string;
  city: string;
  dispatchWindow: string;
  isVerified: boolean;
  isSampleData: boolean;
}

export interface ProductItem {
  id: string;
  slug: string;
  name: string;
  sellerName: string;
  category: Exclude<CategorySlug, "all">;
  tags: readonly Exclude<CategorySlug, "all">[];
  subCategory: string;
  gender?: ProductGender;
  colors?: readonly string[];
  skinTypes?: readonly string[];
  productType?: string;
  priceInr: number;
  originalPriceInr?: number;
  imageSrc: string;
  imageAlt: string;
  galleryImages?: readonly ProductGalleryImage[];
  inStock: boolean;
  stockCount?: number;
  sku?: string;
  recommendedRank: number;
  newestRank: number;
  description?: string;
  variants?: readonly string[];
  variantOptions?: readonly ProductVariantOption[];
  volumeLabel?: string;
  details?: readonly string[];
  specifications?: readonly ProductSpecification[];
  ingredientsAndUsage?: ProductIngredientsAndUsage;
  sellerInfo?: ProductSellerInfo;
}

export interface PriceRangeBucket {
  id: string;
  label: string;
  minInr: number;
  maxInr: number | null;
}

export interface ProductFilterState {
  subCategories: readonly string[];
  genders: readonly ProductGender[];
  sizes: readonly string[];
  colors: readonly string[];
  brands: readonly string[];
  skinTypes: readonly string[];
  productTypes: readonly string[];
  priceRangeId: string | null;
  minDiscountPercent: number | null;
}

export interface EditorialCollectionItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  imageSrc: string;
  imageAlt: string;
  category: Exclude<CategorySlug, "all">;
}

export interface BeautyCategoryItem {
  id: string;
  title: string;
  description: string;
  itemCountLabel: string;
  imageSrc: string;
  imageAlt: string;
}

export interface TrustPillar {
  id: string;
  title: string;
  description: string;
  icon: "sellers" | "payments" | "returns" | "delivery";
}

export interface AddToCartOptions {
  quantity?: number;
  selectedVariant?: string;
  selectedColor?: string;
  sku?: string;
}

export interface CartItem {
  id: string;
  product: ProductItem;
  quantity: number;
  selectedVariant?: string;
  selectedColor?: string;
  sku?: string;
}
