import { useMemo, useState } from "react";
import ToolLayout from "@/components/tools/ToolLayout";
import ToolHead from "@/components/tools/ToolHead";
import { Bluf, DataTable, FaqBlock, HubLinks, NumberField, ProductsCta, Section, SourceList, Stat } from "@/components/tools/parts";
import { engagementRate, fmtInt, fmtPct } from "@/lib/calculators";
import { KOLECT_TIERS } from "@/data/sources";
import { BENCHMARKS } from "@/data/categories";
import type { Faq } from "@/seo/schema";

export const ENGAGEMENT_PATH = "/tools/tiktok-engagement-rate-calculator";
export const ENGAGEMENT_DESCRIPTION = "TikTok engagement rate calculator: (likes + comments + shares) / followers, compared with median engagement for each follower tier.";

const creators = BENCHMARKS.creators;

export const ENGAGEMENT_FAQS: Faq[] = [
  {
    q: "How is TikTok engagement rate calculated?",
    a: "This calculator uses (likes + comments + shares) / followers x 100, using averages per video. Some tools divide by views instead; per-view rates come out higher, so compare numbers only when they use the same formula.",
  },
  {
    q: "What is a good engagement rate on TikTok?",
    a: `It depends on account size. Kolect's creator index shows a median engagement-to-followers rate of ${KOLECT_TIERS[0].engagementPerFollowerPct}% for accounts under 10K followers, ${KOLECT_TIERS[1].engagementPerFollowerPct}% for 10K-100K and ${KOLECT_TIERS[4].engagementPerFollowerPct}% for 1M+. Above your tier's median is good.`,
  },
  {
    q: "Why do bigger TikTok accounts have lower engagement rates?",
    a: "A typical video reaches a smaller share of a large account's followers, so engagement divided by followers falls as accounts grow, even when engagement per view stays similar.",
  },
  {
    q: "What engagement do TikTok Shop promo videos get?",
    a: creators
      ? `In our creator snapshot (${creators.creators} creators, ${creators.videos} videos promoting trending TikTok Shop products), the median video got likes equal to ${creators.like_rate_pct_median}% of its views. Shoppable videos are often viewed far beyond the creator's followers.`
      : "We do not have enough promo-video data to answer this yet.",
  },
  {
    q: "Should sellers pick creators by engagement rate?",
    a: "Use it as one signal. For TikTok Shop, past sales of similar products and typical views per video predict results better than follower count; engagement rate helps spot inactive or inflated audiences.",
  },
];

export default function EngagementRateTool() {
  const [followers, setFollowers] = useState("50000");
  const [likes, setLikes] = useState("1500");
  const [comments, setComments] = useState("60");
  const [shares, setShares] = useState("40");
  const r = useMemo(() => engagementRate(+followers, +likes, +comments, +shares), [followers, likes, comments, shares]);
  return (
    <ToolLayout crumbs={[{ name: "Home", path: "/" }, { name: "Free tools", path: "/tools" }, { name: "Engagement rate calculator", path: ENGAGEMENT_PATH }]}>
      <ToolHead path={ENGAGEMENT_PATH} name="TikTok Engagement Rate Calculator" description={ENGAGEMENT_DESCRIPTION} faqs={ENGAGEMENT_FAQS} crumbs={[{ name: "Home", path: "/" }, { name: "Free tools", path: "/tools" }, { name: "Engagement rate calculator", path: ENGAGEMENT_PATH }]} />
      <h1 className="mt-4 text-[36px] md:text-[48px] font-semibold leading-[1.05] tracking-[-0.04em]">TikTok Engagement Rate Calculator</h1>
      <Bluf>A good TikTok engagement rate depends on account size: above {KOLECT_TIERS[0].engagementPerFollowerPct}% is above the median for accounts under 10K followers, above {KOLECT_TIERS[1].engagementPerFollowerPct}% for 10K-100K, and above {KOLECT_TIERS[4].engagementPerFollowerPct}% for 1M+ (Kolect creator index). Enter followers and the average likes, comments and shares per video. Engagement rate = (likes + comments + shares) / followers. We compare it with the median for your follower tier from a published creator index, because the "normal" rate falls as accounts grow.</Bluf>
      <div className="mt-8 grid gap-6 rounded-2xl border border-[#E9E9EC] p-5 md:grid-cols-2 md:p-6">
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()} aria-label="Engagement calculator inputs">
          <NumberField id="followers" label="Followers" value={followers} onChange={setFollowers} step="1" />
          <NumberField id="likes" label="Average likes per video" value={likes} onChange={setLikes} step="1" />
          <NumberField id="comments" label="Average comments per video" value={comments} onChange={setComments} step="1" />
          <NumberField id="shares" label="Average shares per video" value={shares} onChange={setShares} step="1" />
        </form>
        <div className="grid content-start gap-3">
          <Stat label="Engagement rate" value={r ? fmtPct(r.ratePct, 2) : "-"} />
          <Stat label="Tier benchmark (median)" value={r ? `${fmtPct(r.benchmarkPct, 2)} (${r.tierLabel})` : "-"} />
          {r && <p className="text-[14px] text-[#2A2C30]">Your rate is <strong>{r.vsBenchmark === "around" ? "around" : r.vsBenchmark}</strong> the median for {r.tierLabel} accounts{r.vsBenchmark === "around" ? "" : " (by more than 20%)"}.</p>}
        </div>
      </div>
      <ProductsCta />
      <Section id="tiers" title="TikTok engagement rate benchmarks by follower tier"
        bluf={<>Median engagement-to-followers falls from {KOLECT_TIERS[0].engagementPerFollowerPct}% for nano accounts to {KOLECT_TIERS[4].engagementPerFollowerPct}% for 1M+ accounts in Kolect's creator index. Compare your rate with your own tier, not with the platform as a whole.</>}>
        <DataTable caption="Median engagement / followers by tier (Kolect creator index, 2026)" head={["Follower tier", "Median engagement rate"]}
          rows={KOLECT_TIERS.map((t) => [t.label, fmtPct(t.engagementPerFollowerPct, 2)])} note="Estimate from a third-party index; see sources." />
      </Section>
      {creators && (
        <Section id="shop-videos" title="Likes per view on TikTok Shop promo videos"
          bluf={<>Across {creators.videos} videos from {creators.creators} creators promoting trending TikTok Shop products, the median video's likes equalled {creators.like_rate_pct_median}% of its views. {creators.earns_commission_pct}% of these creators earned commission on the product.</>}>
          <DataTable caption={`TikProfitPro creator database snapshot (fetched ${creators.fetched}; videos posted ${creators.video_dates.first} to ${creators.video_dates.last})`}
            head={["Follower tier", "Creators", "Videos", "Median likes / views"]}
            rows={creators.tiers.map((t) => [t.tier, fmtInt(t.creators), fmtInt(t.videos), t.like_rate_pct_median != null ? fmtPct(t.like_rate_pct_median, 2) : `too few creators (<${BENCHMARKS.min_sample})`])}
            note="Likes only (comments and shares were not in this data), measured per view, so not comparable with the follower-based rate above." />
        </Section>
      )}
      <p className="mt-8 text-[15px] text-[#2A2C30]">Picking creators for a TikTok Shop product? Estimate what a creator would earn with the <a className="underline" href="/tools/tiktok-affiliate-commission-calculator/">affiliate commission calculator</a>, then check the commission still leaves you profit in the <a className="underline" href="/tools/tiktok-shop-profit-calculator/">TikTok Shop profit calculator</a>.</p>
      <FaqBlock faqs={ENGAGEMENT_FAQS} />
      <SourceList ids={["kolectRates"]} extra={creators ? <li>Promo-video likes: TikProfitPro creator database snapshot, {creators.creators} creators and {creators.videos} promo videos for 50 trending TikTok Shop US products.</li> : null} />
      <HubLinks current={ENGAGEMENT_PATH} />
    </ToolLayout>
  );
}
