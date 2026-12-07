import type { PublicFeature, PublicPackage } from "@/lib/catalog";

export interface PriceBreakdown {
  packagePrice: number;
  addonsTotal: number;
  discountTotal: number;
  total: number;
  advancePercent: number;
  advanceAmount: number;
  remainingAmount: number;
  chargedFeatureIds: string[];
}

export function calculateOrderPricing({
  selectedPackage,
  selectedFeatureIds,
  allFeatures,
  advancePercent,
}: {
  selectedPackage: PublicPackage;
  selectedFeatureIds: string[];
  allFeatures: PublicFeature[];
  advancePercent: number;
}): PriceBreakdown {
  const includedSet = new Set(selectedPackage.featureIds);
  const featureById = new Map(allFeatures.map((f) => [f.id, f]));

  const chargedFeatureIds: string[] = [];
  let addonsTotal = 0;

  for (const fid of Array.from(new Set(selectedFeatureIds))) {
    if (includedSet.has(fid)) continue;
    const feat = featureById.get(fid);
    if (!feat) continue;
    if (feat.addon_price > 0) {
      addonsTotal += feat.addon_price;
      chargedFeatureIds.push(fid);
    }
  }

  const packagePrice = Math.max(0, selectedPackage.price);
  const discountTotal = 0;
  const total = Math.max(0, packagePrice + addonsTotal - discountTotal);
  const clampedAdvance = Math.min(100, Math.max(0, advancePercent));
  const advanceAmount = Math.round((total * clampedAdvance) / 100);
  const remainingAmount = Math.max(0, total - advanceAmount);

  return {
    packagePrice,
    addonsTotal,
    discountTotal,
    total,
    advancePercent: clampedAdvance,
    advanceAmount,
    remainingAmount,
    chargedFeatureIds,
  };
}

export function findBetterPackageSuggestion({
  currentPackage,
  allPackages,
  selectedFeatureIds,
  allFeatures,
}: {
  currentPackage: PublicPackage;
  allPackages: PublicPackage[];
  selectedFeatureIds: string[];
  allFeatures: PublicFeature[];
}): { package: PublicPackage; currentTotal: number; upgradeTotal: number; savings: number } | null {
  const currentBreakdown = calculateOrderPricing({
    selectedPackage: currentPackage,
    selectedFeatureIds,
    allFeatures,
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
