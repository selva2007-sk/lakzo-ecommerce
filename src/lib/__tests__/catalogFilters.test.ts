import { describe, expect, it } from "vitest";
import { CATALOG_PRODUCTS } from "@/data/products";
import {
  countActiveFilters,
  filterDepartmentProducts,
  getAvailableFilterFacets,
  getDepartmentProducts,
  INITIAL_FILTER_STATE,
  sortProducts,
} from "@/lib/catalogFilters";
import { calculateDiscountPercent } from "@/lib/format";

describe("catalogFilters", () => {
  it("extracts department-specific facets for fashion, beauty, men, women, and kids", () => {
    const fashionProducts = getDepartmentProducts(CATALOG_PRODUCTS, "fashion");
    const fashionFacets = getAvailableFilterFacets(fashionProducts, "fashion");
    expect(fashionFacets.genders.length).toBeGreaterThan(0);
    expect(fashionFacets.sizes.length).toBeGreaterThan(0);
    expect(fashionFacets.colors.length).toBeGreaterThan(0);

    const beautyProducts = getDepartmentProducts(CATALOG_PRODUCTS, "beauty");
    const beautyFacets = getAvailableFilterFacets(beautyProducts, "beauty");
    expect(beautyFacets.genders).toHaveLength(0);
    expect(beautyFacets.sizes).toHaveLength(0);
    expect(beautyFacets.skinTypes).toContain("Sensitive");
    expect(beautyFacets.productTypes).toContain("Serum");
  });

  it("filters fashion products by gender, size, colour, brand, price range, and discount", () => {
    const fashionProducts = getDepartmentProducts(CATALOG_PRODUCTS, "fashion");

    const filtered = filterDepartmentProducts(
      fashionProducts,
      "fashion",
      {
        ...INITIAL_FILTER_STATE,
        genders: ["women"],
        sizes: ["M"],
        colors: ["Ivory"],
        brands: ["AURA ATELIER"],
        priceRangeId: "2000-4000",
        minDiscountPercent: 20,
      },
      ""
    );

    expect(filtered).toHaveLength(1);
    expect(filtered[0].slug).toBe("ivory-raw-silk-tunic-kurta");
  });

  it("filters beauty products by category, brand, skin type, product type, price, and discount", () => {
    const beautyProducts = getDepartmentProducts(CATALOG_PRODUCTS, "beauty");

    const filtered = filterDepartmentProducts(
      beautyProducts,
      "beauty",
      {
        ...INITIAL_FILTER_STATE,
        subCategories: ["Skincare"],
        brands: ["VANA BOTANICALS"],
        skinTypes: ["Sensitive"],
        productTypes: ["Cleanser"],
        priceRangeId: "1500-2000",
        minDiscountPercent: 15,
      },
      ""
    );

    expect(filtered).toHaveLength(1);
    expect(filtered[0].slug).toBe("gentle-amino-gel-cleanser-duo");
  });

  it("sorts products across all 5 sort options", () => {
    const menProducts = getDepartmentProducts(CATALOG_PRODUCTS, "men");

    const byRecommended = sortProducts(menProducts, "recommended");
    expect(byRecommended[0].recommendedRank).toBeLessThanOrEqual(
      byRecommended[1].recommendedRank
    );

    const byNewest = sortProducts(menProducts, "newest");
    expect(byNewest[0].newestRank).toBeGreaterThanOrEqual(
      byNewest[1].newestRank
    );

    const byPriceAsc = sortProducts(menProducts, "price-asc");
    expect(byPriceAsc[0].priceInr).toBeLessThanOrEqual(byPriceAsc[1].priceInr);

    const byPriceDesc = sortProducts(menProducts, "price-desc");
    expect(byPriceDesc[0].priceInr).toBeGreaterThanOrEqual(
      byPriceDesc[1].priceInr
    );

    const byDiscountDesc = sortProducts(menProducts, "discount-desc");
    const firstDiscount =
      calculateDiscountPercent(
        byDiscountDesc[0].priceInr,
        byDiscountDesc[0].originalPriceInr
      ) ?? 0;
    const lastDiscount =
      calculateDiscountPercent(
        byDiscountDesc[byDiscountDesc.length - 1].priceInr,
        byDiscountDesc[byDiscountDesc.length - 1].originalPriceInr
      ) ?? 0;
    expect(firstDiscount).toBeGreaterThanOrEqual(lastDiscount);
  });

  it("counts active filters accurately", () => {
    expect(countActiveFilters(INITIAL_FILTER_STATE)).toBe(0);
    expect(
      countActiveFilters({
        ...INITIAL_FILTER_STATE,
        brands: ["KALA STUDIO"],
        sizes: ["M", "L"],
        priceRangeId: "2000-4000",
        minDiscountPercent: 15,
      })
    ).toBe(5);
  });
});
