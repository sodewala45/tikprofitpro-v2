import { Link } from "react-router-dom";
import ToolLayout from "@/components/tools/ToolLayout";
import SEOHead from "@/components/SEOHead";
import { Bluf, DataTable, FaqBlock, HubLinks, ProductsCta, Section, SourceList } from "@/components/tools/parts";
import { STATIC_ROUTES } from "@/seo/routes";
import { articleLd, breadcrumbLd, datasetLd, faqLd, type Faq } from "@/seo/schema";
import { canonicalUrl, href } from "@/seo/site";
import { BENCHMARKS, CATEGORIES, DATA_WINDOW, MIN_SAMPLE, OVERALL, categoryPath, categorySummaryRow, displayName } from "@/data/categories";
import { CRP_RPM_RANGE, KOLECT_TIERS, SOURCES_ACCESSED, VERIFIED_REFERRAL_PCT } from "@/data/sources";
import { fmtInt, fmtMoney, fmtPct, shopProfit } from "@/lib/calculators";

export const REPORT_PATH = "/reports/tiktok-shop-profit-benchmarks";
const TITLE = "2026 TikTok Shop Profit Margin & Creator Commission Benchmark Report";
const P = BENCHMARKS.products;
const C = BENCHMARKS.creators;
const L1 = CATEGORIES.filter((c) => c.level === 1);

const byCommission = [...L1].sort((a, b) => (b.commission_pct.median ?? 0) - (a.commission_pct.median ?? 0));
const byPrice = [...L1].sort((a, b) => (b.price.median ?? 0) - (a.price.median ?? 0));
const byLive = [...L1].sort((a, b) => (b.revenue_share_pct.live ?? 0) - (a.revenue_share_pct.live ?? 0));

const example = (price: number, com: number) =>
  shopProfit({ price, supplierCost: price * 0.25, shipping: 5, referralPct: VERIFIED_REFERRAL_PCT, affiliatePct: com });

const FINDINGS = [
  `Across ${OVERALL.n} top-selling TikTok Shop US products, the median average selling price was ${fmtMoney(OVERALL.price.median ?? 0)}; the middle half sold between ${fmtMoney(OVERALL.price.p25 ?? 0)} and ${fmtMoney(OVERALL.price.p75 ?? 0)}.`,
  `${OVERALL.commission_pct.share_listed_pct}% of products listed an open affiliate commission. The median listed rate was ${OVERALL.commission_pct.median}% (middle half ${OVERALL.commission_pct.p25}% to ${OVERALL.commission_pct.p75}%).`,
  `${displayName(byCommission[0])} had the highest median commission (${byCommission[0].commission_pct.median}%) and ${displayName(byCommission[byCommission.length - 1])} the lowest (${byCommission[byCommission.length - 1].commission_pct.median}%).`,
  `Shoppable videos drove ${OVERALL.revenue_share_pct.video}% of the sample's revenue, LIVE ${OVERALL.revenue_share_pct.live}% and the Shop tab / product cards ${OVERALL.revenue_share_pct.mall}%. ${displayName(byLive[0])} leaned on LIVE the most (${byLive[0].revenue_share_pct.live}%).`,
  `The median product was promoted by ${fmtInt(OVERALL.creators_median ?? 0)} creators and sold ${fmtInt(OVERALL.units_30d_median ?? 0)} units in the 30-day window.`,
  `TikTok's official US referral fee is ${VERIFIED_REFERRAL_PCT}% for most categories (5% for select fine jewelry and Pre-Owned), as listed in its Seller University fee table updated December 1, 2026.`,
];

export const REPORT_FAQS: Faq[] = [
  {
    q: "What is the average profit margin on TikTok Shop?",
    a: "Nobody outside a seller's own books can measure real margins, because supplier costs are private. This report publishes the inputs instead (prices, commissions, fees) and a worked example: at the sample's median price and commission, a product costing 25% of its price with $5 shipping keeps about " +
      `${fmtPct(example(OVERALL.price.median ?? 0, OVERALL.commission_pct.median ?? 0).marginPct)} before ads.`,
  },
  {
    q: "What commission do TikTok Shop sellers pay affiliates?",
    a: `In this sample the median listed open commission was ${OVERALL.commission_pct.median}%, with half of products between ${OVERALL.commission_pct.p25}% and ${OVERALL.commission_pct.p75}%. TikTok allows any rate from 1% to 80%.`,
  },
  {
    q: "What fee does TikTok Shop take from US sellers?",
    a: `A referral fee of ${VERIFIED_REFERRAL_PCT}% for most categories, charged on the sale price plus buyer-paid shipping minus seller discounts; 5% for select fine jewelry and Pre-Owned. Payment processing has no separate line in TikTok's US fee table.`,
  },
  {
    q: "How was this data collected?",
    a: `From a TikProfitPro product database snapshot of ${P.rows} top-selling TikTok Shop US products across ${L1.length} main categories, with a 30-day sales window (${DATA_WINDOW}). Only category-level medians and quartiles are published, and only for categories with at least ${MIN_SAMPLE} products.`,
  },
  {
    q: "Can I use these numbers in my article?",
    a: "Yes. Cite \"TikProfitPro, 2026 TikTok Shop Profit Margin & Creator Commission Benchmark Report\" and link to this page. The data is published under CC BY 4.0.",
  },
];

const CITE_TEXT = `TikProfitPro Data Research Team (2026). ${TITLE}. TikProfitPro. ${canonicalUrl(REPORT_PATH)}`;
const CITE_HTML = `<a href="${canonicalUrl(REPORT_PATH)}">TikProfitPro's 2026 TikTok Shop Profit Margin &amp; Creator Commission Benchmark Report</a>`;

export default function BenchmarkReport() {
  const meta = STATIC_ROUTES[REPORT_PATH];
  const crumbs = [{ name: "Home", path: "/" }, { name: "Reports", path: REPORT_PATH }];
  const modified = BENCHMARKS.generated_at;
  return (
    <ToolLayout crumbs={crumbs}>
      <SEOHead title={meta.title} description={meta.description} path={REPORT_PATH} type="article"
        modifiedTime={modified}
        jsonLd={[
          articleLd({ headline: TITLE, description: meta.description, path: REPORT_PATH, datePublished: modified, dateModified: modified, section: "Research" }),
          datasetLd({
            name: "TikTok Shop US category benchmarks: price, affiliate commission and revenue channel mix",
            description: `Category-level medians and quartiles from ${P.rows} top-selling TikTok Shop US products, sales window ${DATA_WINDOW}.`,
            path: REPORT_PATH,
            temporalCoverage: P.date_ranges[0]?.replace("~", "/") ?? "",
            variableMeasured: ["average selling price", "listed affiliate commission rate", "30-day revenue per product", "revenue share by channel (video, LIVE, shop tab)", "creators per product"],
            dateModified: modified,
          }),
          faqLd(REPORT_FAQS),
          breadcrumbLd(crumbs),
        ]} />
      <h1 className="mt-4 text-[34px] md:text-[46px] font-semibold leading-[1.06] tracking-[-0.04em]">{TITLE}</h1>
      <p className="mt-3 text-[14px] mk-muted">TikProfitPro Data Research Team · Data window {DATA_WINDOW} · Sample: {P.rows} products · Updated {modified}</p>
      <Bluf>
        The median top-selling TikTok Shop US product sold for {fmtMoney(OVERALL.price.median ?? 0)} and offered creators a {OVERALL.commission_pct.median}% commission, and {OVERALL.revenue_share_pct.video}% of revenue came from shoppable videos. Commissions ranged from a {byCommission[byCommission.length - 1].commission_pct.median}% median in {displayName(byCommission[byCommission.length - 1])} to {byCommission[0].commission_pct.median}% in {displayName(byCommission[0])}.
      </Bluf>

      <Section id="key-findings" title="Key findings" bluf="Six numbers a seller or journalist can quote, each computed from the sample described in the method section below.">
        <ol className="list-decimal space-y-2 pl-5 text-[15px] leading-relaxed">{FINDINGS.map((f) => <li key={f}>{f}</li>)}</ol>
      </Section>

      <Section id="categories" title="Price and commission benchmarks by category"
        bluf={`${displayName(byPrice[0])} had the highest median price (${fmtMoney(byPrice[0].price.median ?? 0)}) among the main categories and ${displayName(byPrice[byPrice.length - 1])} the lowest (${fmtMoney(byPrice[byPrice.length - 1].price.median ?? 0)}). Sub-categories are shown where they have at least ${MIN_SAMPLE} products and are not just a copy of their parent.`}>
        <DataTable caption={`Category benchmarks, ${P.rows} top-selling TikTok Shop US products (${DATA_WINDOW})`}
          head={["Category", "n", "Median price", "Price, middle half", "Median commission", "Lists a commission", "Median 30-day revenue"]}
          rows={CATEGORIES.map((c) => {
            const s = categorySummaryRow(c);
            return [c.level === 2 ? `↳ ${s.name}` : s.name, s.n, s.price, s.priceRange, s.commission, `${c.commission_pct.share_listed_pct}%`, s.revenue];
          })}
          note={<>Each category links to its calculator: {CATEGORIES.map((c, i) => <span key={c.slug}>{i > 0 && ", "}<Link className="underline" to={href(categoryPath(c.slug))}>{displayName(c)}</Link></span>)}.</>} />
      </Section>

      <Section id="channels" title="Where TikTok Shop revenue comes from: video, LIVE and Shop tab"
        bluf={`${L1.every((c) => (c.revenue_share_pct.video ?? 0) > Math.max(c.revenue_share_pct.live ?? 0, c.revenue_share_pct.mall ?? 0)) ? "Videos were the largest channel in every main category." : "Videos were the largest channel in most main categories."} LIVE mattered most in ${displayName(byLive[0])} (${byLive[0].revenue_share_pct.live}% of revenue) and least in ${displayName(byLive[byLive.length - 1])} (${byLive[byLive.length - 1].revenue_share_pct.live}%).`}>
        <DataTable caption="Share of category revenue by channel" head={["Category", "Shoppable video", "LIVE", "Shop tab and product cards", "Median creators per product"]}
          rows={L1.map((c) => [displayName(c), `${c.revenue_share_pct.video}%`, `${c.revenue_share_pct.live}%`, `${c.revenue_share_pct.mall}%`, fmtInt(c.creators_median ?? 0)])} />
      </Section>

      <Section id="fees" title="TikTok Shop fee structure for US sellers"
        bluf={`TikTok's US referral fee is ${VERIFIED_REFERRAL_PCT}% for most categories and 5% for select fine jewelry and Pre-Owned. It is charged on the sale price plus buyer-paid shipping, minus seller discounts; creator commission is set by the seller on top.`}>
        <DataTable caption={`TikTok Shop US fees (official sources, accessed ${SOURCES_ACCESSED})`} head={["Fee", "Rate", "Notes"]}
          rows={[
            ["Referral fee, most categories", `${VERIFIED_REFERRAL_PCT}%`, "Since April 1, 2024; base includes buyer-paid shipping"],
            ["Referral fee, select fine jewelry and Pre-Owned", "5%", "Diamond, gold, jade, platinum/carat gold, ruby/sapphire/emerald"],
            ["High-value tier (listed categories)", "2.9% (ended)", "Ran Oct 30 to Dec 31, 2026 and has ended; applied only to the part of a sale above the category threshold"],
            ["Refund administration fee", "20% of the referral fee", "Capped at $5 per SKU since May 15, 2025"],
            ["Affiliate commission", "1% - 80%", "Set by the seller; paid only on creator-attributed orders"],
          ]} />
      </Section>

      <Section id="margin-example" title="What is left after fees: a worked example per category"
        bluf={`Real margins depend on private supplier costs, so this table is a calculation, not a measurement: median price and commission per category, supplier cost at 25% of price, $5 shipping, the ${VERIFIED_REFERRAL_PCT}% fee and no ads. Change any input in the free calculator.`}>
        <DataTable caption="Illustrative profit per unit (assumption-based, not observed)" head={["Category", "Median price", "Fee + commission", "Net profit / unit", "Margin", "Break-even ROAS"]}
          rows={L1.map((c) => {
            const price = c.price.median ?? 0;
            const r = example(price, c.commission_pct.median ?? 0);
            return [displayName(c), fmtMoney(price), fmtMoney(r.referralFee + r.affiliateCommission), fmtMoney(r.netProfit), fmtPct(r.marginPct), r.breakEvenRoas ? r.breakEvenRoas.toFixed(2) : "-"];
          })}
          note={<>Try your own numbers in the <Link className="underline" to={href("/tools/tiktok-shop-profit-calculator")}>TikTok Shop profit calculator</Link>.</>} />
      </Section>

      {C && (
        <Section id="creators" title="Creator benchmarks: engagement and pay"
          bluf={`In our creator snapshot (${C.creators} creators, ${C.videos} promo videos for trending products), the median video's likes equalled ${C.like_rate_pct_median}% of its views, and ${C.earns_commission_pct}% of creators earned commission. Pay figures below are third-party estimates, labelled as such.`}>
          <DataTable caption={`Likes per view on TikTok Shop promo videos (TikProfitPro creator database snapshot, fetched ${C.fetched})`} head={["Follower tier", "Creators", "Videos", "Median likes / views"]}
            rows={C.tiers.map((t) => [t.tier, fmtInt(t.creators), fmtInt(t.videos), t.like_rate_pct_median != null ? fmtPct(t.like_rate_pct_median, 2) : `fewer than ${MIN_SAMPLE} creators`])} />
          <div className="mt-5">
            <DataTable caption="Creator pay estimates (third-party, cited below)" head={["Measure", "Estimate", "Source"]}
              rows={[
                ["Creator Rewards Program, per 1,000 qualified views", `$${CRP_RPM_RANGE.low.toFixed(2)} - $${CRP_RPM_RANGE.high.toFixed(2)}`, "Creator-reported payouts (Uppbeat, via How Influencers Make Money)"],
                ...KOLECT_TIERS.map((t) => [`Sponsored post, ${t.label}`, `${fmtMoney(t.postMedian, 0)} median`, "Kolect agreed fees, Aug 2025 - Oct 2026"]),
              ]} />
          </div>
        </Section>
      )}

      <Section id="method" title="Methodology and limitations"
        bluf={`The sample is ${P.rows} top-selling TikTok Shop US products from a TikProfitPro product database snapshot with a 30-day sales window (${DATA_WINDOW}). Figures are medians and quartiles per category; categories under ${MIN_SAMPLE} products are left out.`}>
        <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-[#2A2C30]">
          <li>Sample: the top-selling products per category at the time of the snapshot ({P.inputs.length} category pulls, {P.rows} unique products after de-duplication by TikTok product ID), keeping only products with at least {fmtMoney(BENCHMARKS.min_revenue_30d, 0)} in sales in the 30-day window ({P.inputs.reduce((a, i) => a + (i.below_min_revenue ?? 0), 0)} lower-revenue rows were excluded). Top sellers are not typical listings, so medians here are higher than for TikTok Shop as a whole.</li>
          <li>Date range: {DATA_WINDOW}. Prices, commissions and channel mix change over time; the report will be refreshed with newer snapshots.</li>
          <li>Price: the product's average selling price in the window. Commission: the open affiliate commission listed for the product; products with none listed are excluded from commission medians.</li>
          <li>Channel shares: summed revenue per channel divided by summed revenue for the category.</li>
          <li>Supplier cost is not in the data, so no measured margin is published; the margin table is a labelled calculation.</li>
          <li>Only category-level aggregates are published; no individual product data from the snapshot appears on this site.</li>
          <li>Computed by <code>scripts/build-benchmarks.py</code> into <code>src/data/benchmarks.json</code> (generated {BENCHMARKS.generated_at}).</li>
        </ul>
      </Section>

      <Section id="cite" title="How to cite this report" bluf="Free to quote and republish under CC BY 4.0 with a link to this page.">
        <div className="space-y-4">
          <div>
            <p className="text-[13px] font-medium mk-muted">Text citation</p>
            <pre className="mt-1 whitespace-pre-wrap rounded-xl border border-[#E9E9EC] bg-[#F5F5F6] p-3 text-[13px]">{CITE_TEXT}</pre>
          </div>
          <div>
            <p className="text-[13px] font-medium mk-muted">HTML link</p>
            <pre className="mt-1 whitespace-pre-wrap rounded-xl border border-[#E9E9EC] bg-[#F5F5F6] p-3 text-[13px]">{CITE_HTML}</pre>
          </div>
          <div>
            <p className="text-[13px] font-medium mk-muted">Quotable line</p>
            <pre className="mt-1 whitespace-pre-wrap rounded-xl border border-[#E9E9EC] bg-[#F5F5F6] p-3 text-[13px]">{`According to TikProfitPro's analysis of ${P.rows} top-selling TikTok Shop US products (${DATA_WINDOW}), the median affiliate commission was ${OVERALL.commission_pct.median}% and ${OVERALL.revenue_share_pct.video}% of revenue came from shoppable videos.`}</pre>
          </div>
        </div>
      </Section>

      <ProductsCta />
      <FaqBlock faqs={REPORT_FAQS} />
      <SourceList ids={["referralFees", "referralFeeUpdate2024", "affiliateCommission", "crpRules", "crpRpm", "kolectRates"]}
        extra={<li>Product and creator figures: TikProfitPro product and creator database snapshots (see methodology).</li>} />
      <HubLinks current={REPORT_PATH} />
    </ToolLayout>
  );
}
