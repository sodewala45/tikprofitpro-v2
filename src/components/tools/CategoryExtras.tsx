// Hand-written, category-specific copy for individual /tools/tiktok-shop-profit-calculator/:category
// pages, so a page has content of its own beyond the shared template. Every figure is read from
// the category's benchmark data (src/data/benchmarks.json) and the calculator defaults, so the copy
// stays in step with the table and the calculator above it if the benchmarks are rebuilt.
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Section } from "@/components/tools/parts";
import { fmtInt, fmtMoney, shopProfit } from "@/lib/calculators";
import { VERIFIED_REFERRAL_PCT } from "@/data/sources";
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
