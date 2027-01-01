// Public sources behind every number on the calculator and report pages that is not computed
// from our own data. Re-check them when TikTok changes its fee table or programme rules.
export const SOURCES_ACCESSED = "2026-12-03";

export type Source = { id: string; label: string; url: string; note?: string };

export const SOURCES = {
  referralFees: {
    id: "referralFees",
    label: "TikTok Shop Seller University (US): TikTok Shop Referral Fees by Category, updated 12/01/2026",
    url: "https://seller-us.tiktok.com/university/essay?knowledge_id=5988482086864682&lang=en",
    note: "6% for most categories; 5% for five fine-jewelry sub-categories and Pre-Owned. Fee base = net sales - seller discount + customer-paid shipping. A temporary 2.9% tier above a threshold in listed high-value categories ran Oct 30 to Dec 31, 2026 and has ended.",
  },
  referralFeeUpdate2024: {
    id: "referralFeeUpdate2024",
    label: "TikTok Shop Seller University (US): TikTok Shop Referral Fee Updates - 2024",
    url: "https://seller-us.tiktok.com/university/essay?knowledge_id=5982454398175018",
    note: "Referral fee rose to 6% per qualified order from April 1, 2024; refund administration fee is 20% of the referral fee, capped at $5 per SKU from May 15, 2025.",
  },
  affiliateCommission: {
    id: "affiliateCommission",
    label: "TikTok Shop Seller University (US): Setting Up Affiliate Collaborations",
    url: "https://seller-us.tiktok.com/university/essay?knowledge_id=6837873164896001&lang=en",
    note: "Sellers set affiliate commission between 1% and 80%; a target collaboration rate overrides the open rate.",
  },
  crpRules: {
    id: "crpRules",
    label: "TikTok Help Center: Creator Rewards Program",
    url: "https://www.tiktok.com/support/faq_detail?id=7581821550694013452",
    note: "18+, 10,000 followers, 100,000 video views in the last 30 days, original videos at least one minute long; rewards = qualified views x RPM; a video earns after 1,000 qualified For You views.",
  },
  crpRpm: {
    id: "crpRpm",
    label: "How Influencers Make Money: How much does TikTok pay creators? (cites Uppbeat's 2026 roundup of creator-reported payouts)",
    url: "https://howinfluencersmakemoney.com/how-much-does-tiktok-pay/",
    note: "TikTok publishes no RPM. Creator-reported estimate: $0.36 to $1.04 per 1,000 qualified views.",
  },
  kolectRates: {
    id: "kolectRates",
    label: "Kolect: How much do TikTok influencers charge per post? 2026 rates by tier (agreed fees, Aug 2025 - Oct 2026)",
    url: "https://www.kolect.ai/guides/tiktok-influencer-rates",
    note: "Median agreed single-post fees and price per 1,000 average views by follower tier and niche; median engagement / followers by tier from Kolect's creator index.",
  },
} satisfies Record<string, Source>;

/** The verified default US referral fee (most categories), from SOURCES.referralFees. */
export const VERIFIED_REFERRAL_PCT = 6;

/** Creator Rewards Program RPM estimate range, USD per 1,000 qualified views (SOURCES.crpRpm). Estimate. */
export const CRP_RPM_RANGE = { low: 0.36, high: 1.04 } as const;

export type FollowerTier = "nano" | "micro" | "mid" | "macro" | "mega";

/** Kolect single-post benchmarks by follower tier (SOURCES.kolectRates). */
export const KOLECT_TIERS: {
  tier: FollowerTier;
  label: string;
  min: number;
  max: number;
  postMedian: number;
  postP25: number;
  postP75: number;
  engagementPerFollowerPct: number;
}[] = [
  { tier: "nano", label: "Nano (under 10K)", min: 0, max: 10_000, postMedian: 150, postP25: 50, postP75: 250, engagementPerFollowerPct: 3.6 },
  { tier: "micro", label: "Micro (10K-100K)", min: 10_000, max: 100_000, postMedian: 290, postP25: 150, postP75: 500, engagementPerFollowerPct: 1.03 },
  { tier: "mid", label: "Mid-tier (100K-500K)", min: 100_000, max: 500_000, postMedian: 500, postP25: 300, postP75: 700, engagementPerFollowerPct: 0.75 },
  { tier: "macro", label: "Macro (500K-1M)", min: 500_000, max: 1_000_000, postMedian: 625, postP25: 400, postP75: 1500, engagementPerFollowerPct: 0.95 },
  { tier: "mega", label: "Mega (1M+)", min: 1_000_000, max: Number.POSITIVE_INFINITY, postMedian: 1000, postP25: 500, postP75: 1800, engagementPerFollowerPct: 0.73 },
];

/** Kolect: agreed fee per collaboration in USD per 1,000 average views, by creator niche (SOURCES.kolectRates). */
export const KOLECT_NICHES: { id: string; label: string; perThousandViews: number; medianFee: number }[] = [
  { id: "health-fitness", label: "Health & fitness", perThousandViews: 87.96, medianFee: 250 },
  { id: "tech", label: "Tech", perThousandViews: 58.17, medianFee: 480 },
  { id: "fashion", label: "Fashion", perThousandViews: 41.17, medianFee: 450 },
  { id: "beauty", label: "Beauty", perThousandViews: 33.24, medianFee: 400 },
  { id: "lifestyle", label: "Lifestyle", perThousandViews: 22.21, medianFee: 450 },
  { id: "food", label: "Food", perThousandViews: 21.26, medianFee: 500 },
  { id: "education", label: "Education", perThousandViews: 20.92, medianFee: 400 },
  { id: "parenting", label: "Parenting & family", perThousandViews: 18.41, medianFee: 500 },
  { id: "entertainment", label: "Entertainment", perThousandViews: 12.34, medianFee: 400 },
];
