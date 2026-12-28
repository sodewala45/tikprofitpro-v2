// Hand-written, category-specific copy for individual /tools/tiktok-shop-profit-calculator/:category
// pages, so a page has content of its own beyond the shared template. Every figure is read from
// the category's benchmark data (src/data/benchmarks.json) and the calculator defaults, so the copy
// stays in step with the table and the calculator above it if the benchmarks are rebuilt.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Section } from "@/components/tools/parts";
import { fmtInt, fmtMoney, shopProfit } from "@/lib/calculators";
import { SOURCES, VERIFIED_REFERRAL_PCT } from "@/data/sources";
import { categoryDefaults, displayName, type CategoryBenchmark } from "@/data/categories";
import { href } from "@/seo/site";

const A = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link className="underline" to={href(to)}>{children}</Link>
);

const pct = (v: number | null | undefined) => `${v ?? 0}%`;

/** Sentences appended to the benchmarks summary (BLUF). */
export function BenchmarksBlufExtra({ c }: { c: CategoryBenchmark }) {
  if (c.slug !== "beauty-personal-care") return null;
  return (
    <>
      {" "}
      {c.commission_pct.share_listed_pct === 100 && <>Every product in the sample listed an open commission, so creators know what they earn before they agree to promote. </>}
      To model what a creator would make at your rate, use the{" "}
      <A to="/tools/tiktok-affiliate-commission-calculator">TikTok affiliate commission calculator</A>.
    </>
  );
}

/** Extra checklist under "Selling {category} on TikTok Shop: what to check". */
export function WhatToCheckExtra({ c }: { c: CategoryBenchmark }) {
  if (c.slug === "cutlery-tableware") return <CutleryWhatToCheck c={c} />;
  if (c.slug !== "beauty-personal-care") return null;
  const rs = c.revenue_share_pct;
  const cm = c.commission_pct;
  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-[#2A2C30]">
      <p>Three more things to work through before you list a beauty product:</p>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Compliance first.</strong> Check what TikTok requires for your exact product type in Seller Center before you order stock. Some beauty items sit in categories that need approval, and approval takes time you should not spend while a supplier waits.
        </li>
        <li>
          <strong>Plan around videos, not LIVE.</strong> In this sample, {pct(rs.video)} of revenue came through shoppable videos and only {pct(rs.live)} through LIVE. Your creator budget and your own content plan should go to short videos first, with LIVE as a supporting channel.
        </li>
        <li>
          <strong>Price and commission off the medians.</strong> The middle half of top sellers priced between {fmtMoney(c.price.p25 ?? 0)} and {fmtMoney(c.price.p75 ?? 0)}, and the median open commission was {pct(cm.median)} (middle half {pct(cm.p25)} to {pct(cm.p75)}). A price inside that band and a commission at or above {pct(cm.median)} make your listing easy for creators to compare against what already sells. Check your supplier quote against the calculator above before you commit to either.
        </li>
      </ul>
      <p>
        When you know what to sell, the next question is where to get it. Our guide to{" "}
        <A to="/suppliers">where to source TikTok Shop products</A> walks through Alibaba and AliExpress options. For the full picture on how beauty margins compare with other categories, see the{" "}
        <A to="/reports/tiktok-shop-profit-benchmarks">TikTok Shop profit and commission benchmarks by category</A>.
      </p>
    </div>
  );
}

/** Extra section after "what to check": is the category profitable? */
export function ProfitabilitySection({ c }: { c: CategoryBenchmark }) {
  if (c.slug !== "beauty-personal-care") return null;
  const n = displayName(c);
  const d = categoryDefaults(c);
  const r = shopProfit({ price: +d.price, supplierCost: +d.supplierCost, shipping: +d.shipping, referralPct: VERIFIED_REFERRAL_PCT, affiliatePct: +d.affiliatePct });
  const revenue = fmtMoney(c.revenue_30d.median ?? 0, 0);
  return (
    <Section id="profitability" title={`Is ${n} profitable on TikTok Shop?`}>
      <div className="space-y-4 text-[15px] leading-relaxed text-[#2A2C30]">
        <p>
          The sample numbers say the category can pay, if you can compete for creators. Among these top sellers, median 30-day revenue was {revenue} and median units sold were {fmtInt(c.units_30d_median ?? 0)}, but each product had a median of {fmtInt(c.creators_median ?? 0)} creators promoting it, and the median creator conversion ratio was {pct(c.creator_conversion_pct_median)}.
        </p>
        <p>
          Two things follow from that. First, your commission offer is a competitive tool: at a {pct(c.commission_pct.median)} median, creators compare offers side by side, so a below-median rate is hard to work with. Second, price has to clear the fee stack. At the calculator's default numbers above ({fmtMoney(+d.price)} price, {d.affiliatePct}% commission, {VERIFIED_REFERRAL_PCT}% referral fee, and the example {fmtMoney(+d.supplierCost)} supplier cost and {fmtMoney(+d.shipping)} shipping), a product leaves {fmtMoney(r.netProfit)} of net profit per unit before ads and breaks even at a {r.breakEvenPrice != null ? fmtMoney(r.breakEvenPrice) : "-"} selling price. Your own supplier cost and shipping move both figures. If your margin is thin, the product needs strong organic creator coverage rather than paid traffic: at these numbers, ads must return at least {r.breakEvenRoas != null ? r.breakEvenRoas.toFixed(2) : "-"} times their cost (the break-even ROAS) just to break even.
        </p>
        <p>
          These figures come from top sellers only, so a typical new listing will sell far less than {revenue} a month. Treat the medians as a benchmark for what your pricing and commission need to look like, not as an income forecast. Run your own supplier quote through the calculator above to get your real numbers.
        </p>
      </div>
    </Section>
  );
}

/** Extra FAQ answer text, matched by question, with an optional internal link. Plain text goes to JSON-LD. */
export function faqMore(c: CategoryBenchmark, q: string): { text: string; label: string; path: string } | null {
  if (c.slug !== "beauty-personal-care") return null;
  if (q.startsWith("What fee does TikTok Shop charge")) {
    return {
      text: `For how the ${VERIFIED_REFERRAL_PCT}% fits with payment, refund and ad costs in the total bill, see`,
      label: "TikTok Shop fees for US sellers",
      path: "/blog/tiktok-shop-fees-us-sellers",
    };
  }
  return null;
}

/** Lead link for the hub block on category pages that need it. */
export function hubLead(c: CategoryBenchmark) {
  if (c.slug !== "beauty-personal-care") return undefined;
  return { path: "/tools/tiktok-shop-profit-calculator", label: "TikTok Shop profit calculator", blurb: "The profit calculator for all categories, if you sell outside beauty." };
}

/* ------------------------------------------------------------------ Cookware */

const ExtA = ({ href: url, children }: { href: string; children: ReactNode }) => (
  <a className="underline" href={url} target="_blank" rel="noopener">{children}</a>
);

/** Section heading override for "Selling {category} on TikTok Shop: what to check". */
export function whatToCheckTitle(c: CategoryBenchmark): string | undefined {
  if (c.slug === "cookware") return `Is ${displayName(c)} profitable on TikTok Shop?`;
  return undefined;
}

/** Example numbers for the category's default calculator inputs. */
function example(c: CategoryBenchmark) {
  const d = categoryDefaults(c);
  const r = shopProfit({ price: +d.price, supplierCost: +d.supplierCost, shipping: +d.shipping, referralPct: VERIFIED_REFERRAL_PCT, affiliatePct: +d.affiliatePct });
  return { d, r };
}

/** Summary (BLUF) override for the "what to check" section. */
export function WhatToCheckBluf({ c }: { c: CategoryBenchmark }) {
  if (c.slug === "cutlery-tableware") return <>Three costs to build into your price for this category:</>;
  if (c.slug !== "cookware") return null;
  const { r } = example(c);
  return (
    <>
      In our sample, cookware sells at a higher median price than other kitchen groups: {fmtMoney(c.price.median ?? 0)}, with the middle half between {fmtMoney(c.price.p25 ?? 0)} and {fmtMoney(c.price.p75 ?? 0)}. A higher price gives fees and commissions more room before they eat the margin, which is why, on the calculator's example costs, cookware still clears {Math.floor(r.marginPct / 10) * 10}% margin after the {VERIFIED_REFERRAL_PCT}% referral fee and a creator commission.
    </>
  );
}

/** Body that replaces the "Part of {parent}" line, plus the cookware-only sections after it. */
export function CookwareBody({ c }: { c: CategoryBenchmark }) {
  if (c.slug !== "cookware") return null;
  const rs = c.revenue_share_pct;
  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-[#2A2C30]">
      <p>
        Cookware also leans on LIVE selling more than any other category here. Streams brought in {pct(rs.live)} of revenue, against {pct(rs.video)} from shoppable videos and just {pct(rs.mall)} from the Shop tab. If you sell cookware, plan for LIVE demos: that is where most of this category's revenue came from in the sample, so your affiliate commission budget has to work for creators who go live, not only for short videos.
      </p>
      <p>
        The numbers support that: top cookware listings had a median of {fmtInt(c.creators_median ?? 0)} creators promoting each product and sold about {fmtInt(c.units_30d_median ?? 0)} units in 30 days, at a {pct(c.creator_conversion_pct_median)} creator conversion ratio. To compare cookware against other kitchen groups, see the{" "}
        <A to="/tools/tiktok-shop-profit-calculator/kitchenware">kitchenware profit calculator</A> and the{" "}
        <A to="/reports/tiktok-shop-profit-benchmarks">TikTok Shop profit benchmarks by category</A>, which cover every category with method and sources.
      </p>
      <p>
        One caveat, the same one under the benchmark tables: these figures are a sample of {c.n} top-selling cookware products from a 30-day window. Typical, non-top listings will sell less than the {fmtMoney(c.revenue_30d.median ?? 0, 0)} median revenue shown.
      </p>
      <p>
        If you want to see what is selling right now in other categories, the <A to="/trending">trending TikTok Shop products this week</A> page lists current US best sellers with an example margin check.
      </p>
    </div>
  );
}

export function CookwareSections({ c }: { c: CategoryBenchmark }) {
  if (c.slug !== "cookware") return null;
  const { d, r } = example(c);
  const price = +d.price;
  const aff = +d.affiliatePct;
  const cm = c.commission_pct;
  const p75Commission = (price * (cm.p75 ?? 0)) / 100;
  const afterFees = price - r.referralFee - r.affiliateCommission;
  return (
    <>
      <Section id="fees-and-commissions" title="How TikTok Shop fees and commissions affect cookware margins">
        <div className="space-y-4 text-[15px] leading-relaxed text-[#2A2C30]">
          <p>Two numbers come off every cookware sale before you count profit: the TikTok referral fee and the affiliate commission.</p>
          <p>
            The referral fee is {VERIFIED_REFERRAL_PCT}% for most categories on TikTok Shop US, including cookware (<ExtA href={SOURCES.referralFees.url}>TikTok Shop US referral fees by category</ExtA>). The fee is calculated on the sale price plus any shipping the buyer pays, minus seller discounts, and payment processing is included, so there is no separate transaction fee. At the sample's {fmtMoney(price)} median price with free shipping, that is {fmtMoney(r.referralFee)} per unit. If a buyer pays shipping, the fee applies to that shipping too, which is one reason many sellers build shipping into the price. TikTok's <ExtA href={SOURCES.referralFeeUpdate2024.url}>referral fee updates</ExtA> also list a refund administration fee of 20% of the referral fee, capped at $5 per SKU, which adds to the cost of every return.
          </p>
          <p>
            The affiliate commission is what you choose to pay creators. {cm.share_listed_pct === 100 ? `All ${c.n} products in the sample list` : `${cm.share_listed_pct}% of the products in the sample list`} an open commission, with a median of {pct(cm.median)} (middle half {pct(cm.p25)} to {pct(cm.p75)}). TikTok lets sellers set any rate from 1% to 80% (<ExtA href={SOURCES.affiliateCommission.url}>setting up affiliate collaborations</ExtA>). On a {fmtMoney(price)} sale, the default {aff}% here costs {fmtMoney(r.affiliateCommission)} per unit. Because cookware sells on LIVE more than any other category in our sample, your commission has to stay attractive enough for live creators while leaving margin: at {pct(cm.p75)} you would give up {fmtMoney(p75Commission)} on the same sale.
          </p>
          <p>
            Run the two together on the defaults: {fmtMoney(price)} minus {fmtMoney(r.referralFee)} referral fee and {fmtMoney(r.affiliateCommission)} commission leaves about {fmtMoney(afterFees)} before your supplier cost and shipping. That is the amount your sourcing has to beat. To check what a creator earns at a given rate, use the <A to="/tools/tiktok-affiliate-commission-calculator">TikTok affiliate commission calculator</A>.
          </p>
        </div>
      </Section>
      <Section id="step-by-step" title="How to calculate cookware profit step by step">
        <div className="space-y-4 text-[15px] leading-relaxed text-[#2A2C30]">
          <p>
            The calculator above runs this for you, and the general method works for any product in the <A to="/tools/tiktok-shop-profit-calculator/">free TikTok Shop profit calculator</A>. With the default cookware inputs (a {fmtMoney(price)} price, {aff}% commission, and the example {fmtMoney(+d.supplierCost)} supplier cost and {fmtMoney(+d.shipping)} shipping, which you replace with your own):
          </p>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Start with the selling price: {fmtMoney(price)}, the sample median for cookware.</li>
            <li>Subtract the {VERIFIED_REFERRAL_PCT}% referral fee: {fmtMoney(r.referralFee)} on this price.</li>
            <li>Subtract the affiliate commission: {fmtMoney(r.affiliateCommission)} at {aff}%.</li>
            <li>Subtract your supplier cost and shipping per unit from your own quote. The page publishes no supplier-cost benchmark, so use your real numbers.</li>
            <li>Read the results: with the default inputs, net profit is {fmtMoney(r.netProfit)} per unit, a {r.marginPct.toFixed(1)}% margin, and a break-even ROAS of {r.breakEvenRoas != null ? r.breakEvenRoas.toFixed(2) : "-"}, the ad return you need before paid traffic stops losing money.</li>
          </ol>
          <p>If your margin lands much lower than that, check your supplier cost first, then your commission rate. All estimates are before sales tax and assume free shipping to the buyer.</p>
        </div>
      </Section>
    </>
  );
}

/** Full FAQ answer override, matched by question. */
export function faqAnswer(c: CategoryBenchmark, q: string): string | undefined {
  if (c.slug === "cookware" && q.startsWith("How do I calculate profit")) {
    const { r } = example(c);
    return `Subtract your supplier cost, shipping per unit, the ${VERIFIED_REFERRAL_PCT}% referral fee and the affiliate commission from the selling price. The calculator above does this with the cookware medians pre-filled: on the defaults, that works out to ${fmtMoney(r.netProfit)} net profit per unit, a ${r.marginPct.toFixed(1)}% margin and a ${r.breakEvenRoas != null ? r.breakEvenRoas.toFixed(2) : "-"} break-even ROAS. Use your own supplier quote: we do not publish a supplier-cost benchmark. The step-by-step walk-through above shows every line.`;
  }
  return undefined;
}

/* ------------------------------------------------------- Cutlery & Tableware */

/** Sentence ending for the products CTA under the calculator (replaces its final period). */
export function productsCtaExtra(c: CategoryBenchmark): ReactNode | undefined {
  if (c.slug !== "cutlery-tableware") return undefined;
  return (
    <>
      , or check <Link className="underline" to={href("/trending")}>trending TikTok Shop products this week</Link>.
    </>
  );
}

/** Text appended to the benchmarks table caption. */
export function BenchmarksCaptionExtra({ c }: { c: CategoryBenchmark }) {
  if (c.slug !== "cutlery-tableware") return null;
  return (
    <>
      . Want the same figures for every category? See the{" "}
      <A to="/reports/tiktok-shop-profit-benchmarks">TikTok Shop profit benchmarks report</A>.
    </>
  );
}

function CutleryWhatToCheck({ c }: { c: CategoryBenchmark }) {
  const d = categoryDefaults(c);
  const cm = c.commission_pct;
  const rs = c.revenue_share_pct;
  const price = c.price.median ?? 0;
  const commission = (price * (cm.median ?? 0)) / 100;
  return (
    <div className="space-y-4 text-[15px] leading-relaxed text-[#2A2C30]">
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Packaging and breakage.</strong> Tableware sets are heavy and breakable, so add packaging and a breakage allowance to your shipping cost before you price. If, for example, one order in twenty arrives broken, that cost belongs in the per-unit math, not in a surprise at the end of the month.
        </li>
        <li>
          <strong>Creator commissions.</strong> In our sample, {pct(cm.share_listed_pct)} of the {c.n} top products list an open affiliate commission, with a median of {pct(cm.median)} among those (middle half {pct(cm.p25)} to {pct(cm.p75)}). At the category's {fmtMoney(price)} median price, a {pct(cm.median)} commission is about {fmtMoney(commission)} per sale, close to half the calculator's example {fmtMoney(+d.shipping)} shipping cost. TikTok lets sellers set any rate from 1% to 80% (<ExtA href={SOURCES.affiliateCommission.url}>affiliate collaboration setup</ExtA>).
        </li>
        <li>
          <strong>Where the revenue comes from.</strong> {pct(rs.video)} of the sample's revenue came from shoppable videos and {pct(rs.live)} from LIVE, so put most of your creator budget behind video creators, with LIVE as the smaller channel.
        </li>
      </ul>
      <p>
        Fees are TikTok's, not ours: the {VERIFIED_REFERRAL_PCT}% referral fee applies to the sale price plus any shipping the buyer pays, minus seller discounts (<ExtA href={SOURCES.referralFees.url}>TikTok Shop referral fees by category</ExtA>).
      </p>
    </div>
  );
}

/** FAQ answers rendered with source links (plain `a` text still goes to JSON-LD). */
export function faqNode(c: CategoryBenchmark, q: string): ReactNode | undefined {
  if (c.slug !== "cutlery-tableware") return undefined;
  const cm = c.commission_pct;
  if (q.startsWith("What affiliate commission")) {
    return (
      <>
        {cm.share_listed_pct}% of the {c.n} products listed an open affiliate commission. Among those, the median was {cm.median}% (middle half {cm.p25}% to {cm.p75}%). TikTok lets sellers set any rate from 1% to 80% when{" "}
        <ExtA href={SOURCES.affiliateCommission.url}>setting up affiliate collaborations</ExtA>.
      </>
    );
  }
  if (q.startsWith("What fee does TikTok Shop charge")) {
    return (
      <>
        TikTok Shop US charges a {VERIFIED_REFERRAL_PCT}% referral fee on most categories, including this one, calculated on the sale price plus any shipping the buyer pays, minus seller discounts (<ExtA href={SOURCES.referralFees.url}>referral fees by category</ExtA>). Payment processing is included; there is no separate transaction fee.
      </>
    );
  }
  return undefined;
}
