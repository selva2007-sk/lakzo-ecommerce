import { CATALOG_PRODUCTS } from "@/data/products";
import type {
  AnnouncementItem,
  BeautyCategoryItem,
  CategoryCardItem,
  EditorialCollectionItem,
  NavItem,
  ProductItem,
  TrustPillar,
} from "@/types/catalog";

export { CATALOG_PRODUCTS };

export const ANNOUNCEMENTS: readonly AnnouncementItem[] = [
  {
    id: "ann-style",
    text: "Discover your style with LAKZO.",
    ctaLabel: "Shop Fashion",
    targetCategory: "fashion",
  },
  {
    id: "ann-sellers",
    text: "Curated Indian fashion & clean beauty from verified sellers.",
    ctaLabel: "Explore Beauty",
    targetCategory: "beauty",
  },
  {
    id: "ann-shipping",
    text: "Complimentary delivery across India on orders above ₹1,999.",
  },
];

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { id: "nav-home", label: "Home", href: "/", category: "all" },
  {
    id: "nav-fashion",
    label: "Fashion",
    href: "/fashion",
    category: "fashion",
  },
  {
    id: "nav-beauty",
    label: "Beauty",
    href: "/beauty",
    category: "beauty",
  },
  { id: "nav-men", label: "Men", href: "/men", category: "men" },
  {
    id: "nav-women",
    label: "Women",
    href: "/women",
    category: "women",
  },
  {
    id: "nav-kids",
    label: "Kids",
    href: "/kids",
    category: "kids",
  },
];

export const CATEGORIES: readonly CategoryCardItem[] = [
  {
    id: "cat-men",
    slug: "men",
    name: "Men",
    subtitle: "Tailored & Casual",
    imageSrc: "/images/cat-men.jpg",
    imageAlt: "Men's structured linen overshirt and tailored trousers",
    href: "/men",
  },
  {
    id: "cat-women",
    slug: "women",
    name: "Women",
    subtitle: "Contemporary Silhouettes",
    imageSrc: "/images/cat-women.jpg",
    imageAlt: "Women's tailored ivory and black blazer dress",
    href: "/women",
  },
  {
    id: "cat-kids",
    slug: "kids",
    name: "Kids",
    subtitle: "Organic Cotton Essentials",
    imageSrc: "/images/cat-kids.jpg",
    imageAlt: "Kids' minimalist monochrome cotton co-ord set",
    href: "/kids",
  },
  {
    id: "cat-fashion",
    slug: "fashion",
    name: "Fashion",
    subtitle: "Curated Capsules",
    imageSrc: "/images/cat-fashion.jpg",
    imageAlt: "Curated monochrome fashion garments on studio rack",
    href: "/fashion",
  },
  {
    id: "cat-beauty",
    slug: "beauty",
    name: "Beauty & Personal Care",
    subtitle: "Skincare & Makeup",
    imageSrc: "/images/cat-beauty.jpg",
    imageAlt: "Minimalist glass serum dropper and matte compact",
    href: "/beauty",
  },
];

export const FEATURED_PRODUCTS: readonly ProductItem[] =
  CATALOG_PRODUCTS.slice(0, 8);

export const FASHION_COLLECTIONS: readonly EditorialCollectionItem[] = [
  {
    id: "col-tailoring",
    title: "Monochrome Tailoring",
    subtitle:
      "Clean-lined blazers, pleated trousers, and structured silhouettes crafted for day-to-evening versatility.",
    tag: "Womenswear & Menswear",
    imageSrc: "/images/hero-campaign.jpg",
    imageAlt: "Monochrome Tailoring editorial campaign",
    category: "fashion",
  },
  {
    id: "col-linen",
    title: "Contemporary Linen",
    subtitle:
      "Breathable Indian weaves and relaxed overshirts tailored for warm-weather ease.",
    tag: "Summer Capsule",
    imageSrc: "/images/cat-men.jpg",
    imageAlt: "Contemporary Linen menswear look",
    category: "men",
  },
  {
    id: "col-atelier",
    title: "Atelier Essentials",
    subtitle:
      "Independent studio staples and timeless capsule pieces built to anchor your wardrobe.",
    tag: "Curated Designers",
    imageSrc: "/images/cat-fashion.jpg",
    imageAlt: "Atelier Essentials minimalist wardrobe rack",
    category: "women",
  },
];

export const BEAUTY_CATEGORIES: readonly BeautyCategoryItem[] = [
  {
    id: "beauty-skincare",
    title: "Skincare",
    description:
      "Dermatologically thoughtful serums, barrier creams, and gentle cleansers formulated for Indian climates.",
    itemCountLabel: "Clean Formulations",
    imageSrc: "/images/cat-beauty.jpg",
    imageAlt: "Skincare serum dropper on minimal white plinth",
  },
  {
    id: "beauty-makeup",
    title: "Makeup",
    description:
      "Weightless skin tints, matte compacts, and everyday neutrals designed for effortless wear.",
    itemCountLabel: "Everyday Neutrals",
    imageSrc: "/images/promo-campaign.jpg",
    imageAlt: "Minimalist beauty and makeup editorial display",
  },
  {
    id: "beauty-personal-care",
    title: "Personal Care",
    description:
      "Botanical body care, hair rituals, and restorative essentials from verified wellness houses.",
    itemCountLabel: "Daily Rituals",
    imageSrc: "/images/cat-women.jpg",
    imageAlt: "Personal care and luminous natural beauty look",
  },
];

export const WHY_LAKZO_PILLARS: readonly TrustPillar[] = [
  {
    id: "pillar-sellers",
    title: "Multiple Sellers",
    description:
      "Shop verified Indian fashion labels and independent beauty brands in a single curated marketplace.",
    icon: "sellers",
  },
  {
    id: "pillar-payments",
    title: "Secure Payments",
    description:
      "Protected checkout workflows designed around industry-standard encryption and trusted payment methods.",
    icon: "payments",
  },
  {
    id: "pillar-returns",
    title: "Easy Returns",
    description:
      "Straightforward 14-day return eligibility on apparel and unopened beauty essentials.",
    icon: "returns",
  },
  {
    id: "pillar-delivery",
    title: "Reliable Delivery",
    description:
      "Tracked doorstep dispatch across metro and regional pin codes throughout India.",
    icon: "delivery",
  },
];
