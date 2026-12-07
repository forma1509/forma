import type { PublicFeature, PublicPackage } from "@/lib/catalog";

export interface CustomFeatureItem {
  title: string;
  description?: string;
}

export interface CouponSpec {
  code: string;
  discount_type: "fixed" | "percent";
  discount_value: number;
  applies_to: "all" | "domain" | "package";
  min_order_amount?: number;
}

export interface PriceBreakdown {
  packagePrice: number;
  domainFee: number;
  catalogAddonsTotal: number;
  customFeaturesTotal: number;
  addonsTotal: number;
  discountTotal: number;
  total: number;
  advancePercent: number;
  advanceAmount: number;
  remainingAmount: number;
  includedFeatureLimit: number;
  customFeatureLimit: number;
  usedCatalogCount: number;
  excessCatalogCount: number;
  usedCustomCount: number;
  excessCustomCount: number;
  chargedFeatureIds: string[];
}

export function calculateOrderPricing({
  selectedPackage,
  selectedFeatureIds,
  allFeatures,
  customFeaturesCount = 0,
  domainChoice = "has_domain",
  coupon = null,
  advancePercent,
}: {
  selectedPackage: PublicPackage;
  selectedFeatureIds: string[];
  allFeatures: PublicFeature[];
  customFeaturesCount?: number;
  domainChoice?: "has_domain" | "need_domain";
  coupon?: CouponSpec | null;
  advancePercent: number;
}): PriceBreakdown {
  const featureById = new Map(allFeatures.map((f) => [f.id, f]));
  const uniqueSelectedIds = Array.from(new Set(selectedFeatureIds)).filter((fid) =>
    featureById.has(fid)
  );

  // Quota-based model: any package can select ANY feature up to its quota free of extra charge.
  // Any features beyond included_feature_limit incur extra feature charges (sorted by sort_order so quota covers the first N picked).
  const featureLimit = Math.max(0, selectedPackage.included_feature_limit ?? 20);
  const customLimit = Math.max(0, selectedPackage.custom_feature_limit ?? 0);
  const perExtraCatalogPrice = Math.max(0, selectedPackage.extra_feature_price ?? 300);
  const perExtraCustomPrice = Math.max(0, selectedPackage.custom_feature_price ?? 500);

  const orderedSelected = [...uniqueSelectedIds].sort((a, b) => {
    const fa = featureById.get(a);
    const fb = featureById.get(b);
    return (fa?.sort_order ?? 999) - (fb?.sort_order ?? 999);
  });

  const chargedFeatureIds: string[] = [];
  let catalogAddonsTotal = 0;

  orderedSelected.forEach((fid, index) => {
    if (index >= featureLimit) {
      const feat = featureById.get(fid);
      const fee = feat && feat.addon_price > 0 ? feat.addon_price : perExtraCatalogPrice;
      catalogAddonsTotal += fee;
      chargedFeatureIds.push(fid);
    }
  });

  const excessCustomCount = Math.max(0, customFeaturesCount - customLimit);
  const customFeaturesTotal = excessCustomCount * perExtraCustomPrice;
  const addonsTotal = catalogAddonsTotal + customFeaturesTotal;

  const packagePrice = Math.max(0, selectedPackage.price);
  const domainFee =
    domainChoice === "need_domain" && !selectedPackage.includes_domain
      ? Math.max(0, selectedPackage.domain_addon_price ?? 1000)
      : 0;

  const preDiscountTotal = packagePrice + domainFee + addonsTotal;

  let discountTotal = 0;
  if (coupon && preDiscountTotal >= (coupon.min_order_amount ?? 0)) {
    const baseTarget =
      coupon.applies_to === "domain"
        ? domainFee
        : coupon.applies_to === "package"
          ? packagePrice
          : preDiscountTotal;

    if (coupon.discount_type === "percent") {
      discountTotal = Math.round((baseTarget * Math.min(100, Math.max(0, coupon.discount_value))) / 100);
    } else {
      discountTotal = Math.min(baseTarget, Math.max(0, coupon.discount_value));
    }
  }

  const total = Math.max(0, preDiscountTotal - discountTotal);
  const clampedAdvance = Math.min(100, Math.max(0, advancePercent));
  const advanceAmount = Math.round((total * clampedAdvance) / 100);
  const remainingAmount = Math.max(0, total - advanceAmount);

  return {
    packagePrice,
    domainFee,
    catalogAddonsTotal,
    customFeaturesTotal,
    addonsTotal,
    discountTotal,
    total,
    advancePercent: clampedAdvance,
    advanceAmount,
    remainingAmount,
    includedFeatureLimit: featureLimit,
    customFeatureLimit: customLimit,
    usedCatalogCount: uniqueSelectedIds.length,
    excessCatalogCount: chargedFeatureIds.length,
    usedCustomCount: customFeaturesCount,
    excessCustomCount,
    chargedFeatureIds,
  };
}

export function findBetterPackageSuggestion({
  currentPackage,
  allPackages,
  selectedFeatureIds,
  allFeatures,
  customFeaturesCount = 0,
  domainChoice = "has_domain",
}: {
  currentPackage: PublicPackage;
  allPackages: PublicPackage[];
  selectedFeatureIds: string[];
  allFeatures: PublicFeature[];
  customFeaturesCount?: number;
  domainChoice?: "has_domain" | "need_domain";
}): { package: PublicPackage; currentTotal: number; upgradeTotal: number; savings: number } | null {
  const currentBreakdown = calculateOrderPricing({
    selectedPackage: currentPackage,
    selectedFeatureIds,
    allFeatures,
    customFeaturesCount,
    domainChoice,
    advancePercent: 50,
  });

  const higherPackages = allPackages
    .filter((p) => p.price > currentPackage.price)
    .sort((a, b) => a.price - b.price);

  for (const pkg of higherPackages) {
    const upgradeBreakdown = calculateOrderPricing({
      selectedPackage: pkg,
      selectedFeatureIds,
      allFeatures,
      customFeaturesCount,
      domainChoice,
      advancePercent: 50,
    });
    if (upgradeBreakdown.total <= currentBreakdown.total) {
      return {
        package: pkg,
        currentTotal: currentBreakdown.total,
        upgradeTotal: upgradeBreakdown.total,
        savings: currentBreakdown.total - upgradeBreakdown.total,
      };
    }
  }

  return null;
}
