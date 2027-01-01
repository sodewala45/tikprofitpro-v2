import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ToolLayout from "@/components/tools/ToolLayout";
import SEOHead from "@/components/SEOHead";
import ToolHead from "@/components/tools/ToolHead";
import {
  Bluf, DataTable, EmbedCodeButton, FaqBlock, HubLinks, NumberField, ProductsCta, Section, SourceList, Stat,
} from "@/components/tools/parts";
import NotFound from "@/pages/NotFound";
import {
  BenchmarksBlufExtra, BenchmarksCaptionExtra, CookwareBody, CookwareSections, ProfitabilitySection, WhatToCheckBluf, WhatToCheckExtra, faqAnswer, faqMore, faqNode, hubLead, productsCtaExtra,
  whatToCheckTitle,
} from "@/components/tools/CategoryExtras";
import { fmtMoney, fmtPct, shopProfit } from "@/lib/calculators";
import { VERIFIED_REFERRAL_PCT, SOURCES } from "@/data/sources";
import {
  BENCHMARKS, CATEGORIES, DATA_WINDOW, MIN_SAMPLE, OVERALL, PROFIT_TOOL_PATH, categoryDefaults, categoryDescription,
  categoryFaqs, categoryNote, categoryPath, categorySummaryRow, categoryTitle, childrenOf, displayName, findCategory,
  parentOf, type CategoryBenchmark,
} from "@/data/categories";
import { breadcrumbLd, calculatorAppLd, faqLd, type Faq } from "@/seo/schema";
import { href } from "@/seo/site";

export const PROFIT_TOOL_FAQS: Faq[] = [
  {
    q: "How do I calculate profit on a TikTok Shop sale?",
    a: `Net profit per unit = selling price - supplier cost - shipping - TikTok's referral fee (${VERIFIED_REFERRAL_PCT}% for most US categories) - the affiliate commission you pay creators. Margin is net profit divided by the selling price. Ad spend comes out of what is left, which is why the calculator also shows break-even ROAS.`,
  },
  {
    q: "What is the TikTok Shop referral fee in 2026?",
    a: `TikTok Shop's US category table (updated 12/01/2026) lists ${VERIFIED_REFERRAL_PCT}% for most categories and 5% for five fine-jewelry sub-categories and Pre-Owned items. The fee is charged on the sale price plus shipping paid by the buyer, minus seller discounts. A temporary 2.9% rate on the part of a sale above a threshold in listed high-value categories ran Oct 30 to Dec 31, 2026 and has ended.`,
  },
  {
    q: "Did TikTok Shop raise the referral fee to 8%?",
    a: `Some seller guides say the US fee rose to 8% in 2026, but TikTok's own Seller University fee table, updated December 1, 2026, still lists ${VERIFIED_REFERRAL_PCT}% for most categories, and we found no official TikTok notice of an 8% rate. The rate on your settlement statement is the one you pay, so check it and change the fee field if yours differs.`,
  },
  {
    q: "What is break-even ROAS on TikTok Shop?",
    a: "Break-even ROAS is the return on ad spend at which ads use up all of your profit: selling price divided by net profit per unit before ads. If you earn $8 on a $32 sale, you break even at a ROAS of 4.0; any campaign below that loses money on each order.",
  },
  {
    q: "What affiliate commission should I offer TikTok creators?",
    a: `TikTok lets sellers set 1% to 80%. In our product database snapshot (${OVERALL.n} top-selling US products, ${DATA_WINDOW}), the median listed open commission was ${OVERALL.commission_pct.median}%, with the middle half between ${OVERALL.commission_pct.p25}% and ${OVERALL.commission_pct.p75}%. Offer what your margin can carry after fees and shipping.`,
  },
];

export const PROFIT_TOOL_DESCRIPTION =
  "Free calculator for TikTok Shop US sellers: net profit per unit, profit margin and break-even ROAS after the 6% referral fee, shipping and affiliate commission.";

/** Worked ad-spend example (illustrative inputs, stated in the text). */
const AD_EX = (() => {
  const price = 29.99, cost = 7.5;
  return { price, cost, r: shopProfit({ price, supplierCost: cost, shipping: 5, referralPct: VERIFIED_REFERRAL_PCT, affiliatePct: 10 }) };
})();

/** Price that leaves `target` dollars per order before ads, at the worked example's costs. */
function targetPrice(target: number) {
  return (AD_EX.cost + 5 + target) / (1 - VERIFIED_REFERRAL_PCT / 100 - 0.1);
}

/** The worked example with a seller-funded discount of `pct`%. */
function discounted(pct: number) {
  return shopProfit({ price: AD_EX.price * (1 - pct / 100), supplierCost: AD_EX.cost, shipping: 5, referralPct: VERIFIED_REFERRAL_PCT, affiliatePct: 10 });
}

const BUNDLE = (() => {
  const price = 49.99;
  return { price, r: shopProfit({ price, supplierCost: 7.5 * 2, shipping: 6, referralPct: VERIFIED_REFERRAL_PCT, affiliatePct: 10 }) };
})();

function commissionExtremes() {
  const top = CATEGORIES.filter((c) => c.level === 1 && c.commission_pct.median != null)
    .sort((a, b) => (b.commission_pct.median ?? 0) - (a.commission_pct.median ?? 0));
  if (top.length < 2) return "";
  const hi = top[0], lo = top[top.length - 1];
  return ` ${displayName(hi)} had the highest median commission (${hi.commission_pct.median}%) and ${displayName(lo)} the lowest (${lo.commission_pct.median}%).`;
}

/** Margin in an illustrative scenario (assumptions stated next to the table). */
const exampleMargin = (c: CategoryBenchmark) => {
  const d = categoryDefaults(c);
  return shopProfit({ price: +d.price, supplierCost: +d.supplierCost, shipping: +d.shipping, referralPct: VERIFIED_REFERRAL_PCT, affiliatePct: +d.affiliatePct }).marginPct;
};

function Calculator({ category }: { category?: CategoryBenchmark }) {
  const init = category ? categoryDefaults(category) : { price: "29.99", supplierCost: "7.50", shipping: "5.00", affiliatePct: "10" };
  const [price, setPrice] = useState(init.price);
  const [cost, setCost] = useState(init.supplierCost);
  const [ship, setShip] = useState(init.shipping);
  const [fee, setFee] = useState(String(VERIFIED_REFERRAL_PCT));
  const [aff, setAff] = useState(init.affiliatePct);
  const r = useMemo(() => shopProfit({ price: +price, supplierCost: +cost, shipping: +ship, referralPct: +fee, affiliatePct: +aff }), [price, cost, ship, fee, aff]);
  const has = +price > 0;
  return (
    <div className="mt-8 grid gap-6 rounded-2xl border border-[#E9E9EC] p-5 md:grid-cols-2 md:p-6">
      <form className="space-y-4" onSubmit={(e) => e.preventDefault()} aria-label="Profit calculator inputs">
        <NumberField id="price" label="Selling price ($)" value={price} onChange={setPrice}
          hint={category ? `Prefilled with the ${displayName(category)} median (${fmtMoney(category.price.median ?? 0)}).` : "What the buyer pays for one unit."} />
        <NumberField id="supplier-cost" label="Supplier unit cost ($)" value={cost} onChange={setCost}
          hint="Your Alibaba / AliExpress quote per unit, landed. The prefilled value is an example, not a benchmark." />
        <NumberField id="shipping" label="Shipping cost per unit ($)" value={ship} onChange={setShip} hint="Label or fulfilment cost you pay per order (example value)." />
        <NumberField id="referral-fee" label="TikTok referral fee (%)" value={fee} onChange={setFee} suffix="%"
          hint={<>6% for most US categories per <a className="underline" href={SOURCES.referralFees.url} target="_blank" rel="noopener">TikTok's fee table</a>; 5% for select jewelry and pre-owned.</>} />
        <NumberField id="affiliate" label="Affiliate commission (%)" value={aff} onChange={setAff} suffix="%"
          hint={category ? `Prefilled with the category's median listed commission (${category.commission_pct.median}%). Use 0 if you sell without creators.` : "What you pay creators per sale (TikTok allows 1-80%). Use 0 without creators."} />
      </form>
      <div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
          <Stat label="Net profit / unit" value={has ? fmtMoney(r.netProfit) : "-"} tone={has ? (r.netProfit >= 0 ? "good" : "bad") : undefined} />
          <Stat label="Profit margin" value={has ? fmtPct(r.marginPct) : "-"} />
          <Stat label="Break-even ROAS" value={has && r.breakEvenRoas ? r.breakEvenRoas.toFixed(2) : "-"} />
        </div>
        {has && (
          <dl className="mt-4 space-y-2 text-[14px]">
            <div className="flex justify-between"><dt className="mk-muted">TikTok referral fee</dt><dd className="mk-num">{fmtMoney(-r.referralFee)}</dd></div>
            <div className="flex justify-between"><dt className="mk-muted">Affiliate commission</dt><dd className="mk-num">{fmtMoney(-r.affiliateCommission)}</dd></div>
            <div className="flex justify-between"><dt className="mk-muted">Break-even selling price</dt><dd className="mk-num">{r.breakEvenPrice != null ? fmtMoney(r.breakEvenPrice) : "-"}</dd></div>
          </dl>
        )}
        <p className="mt-4 text-[12px] mk-muted">
          {r.breakEvenRoas == null && has ? "No ROAS breaks even: the sale loses money before any ad spend. " : ""}
          Estimates before sales tax. Assumes free shipping to the buyer (TikTok also charges the fee on buyer-paid shipping).
        </p>
        <div className="mt-4"><EmbedCodeButton /></div>
      </div>
    </div>
  );
}

function CategoryBenchmarks({ c }: { c: CategoryBenchmark }) {
  const n = displayName(c);
  const row = categorySummaryRow(c);
  const parent = parentOf(c);
  const kids = childrenOf(c.slug);
  return (
    <>
      <Section id="benchmarks" title={`${n} benchmarks on TikTok Shop`}
        bluf={<>Across {c.n} top-selling {n} products, the median selling price was {row.price} and the median listed affiliate commission was {row.commission}. {row.video} of the group's revenue came from videos and {row.live} from LIVE ({DATA_WINDOW}).<BenchmarksBlufExtra c={c} /></>}>
        <DataTable
          caption={<>{`${n}: ${c.n} top-selling TikTok Shop US products, 30-day window ${DATA_WINDOW}`}<BenchmarksCaptionExtra c={c} /></>}
          head={["Metric", "Median", "Middle half (25th-75th percentile)"]}
          rows={[
            ["Average selling price", row.price, row.priceRange],
            ["Listed affiliate commission", row.commission, `${c.commission_pct.p25}% to ${c.commission_pct.p75}% (${c.commission_pct.share_listed_pct}% of products list one)`],
            ["Revenue per product, 30 days", row.revenue, `${fmtMoney(c.revenue_30d.p25 ?? 0, 0)} to ${fmtMoney(c.revenue_30d.p75 ?? 0, 0)}`],
            ["Units sold per product, 30 days", row.units, "-"],
            ["Creators promoting each product", row.creators, "-"],
            ["Creator conversion ratio", `${c.creator_conversion_pct_median}%`, "-"],
            ["Product rating", String(c.rating_median), "-"],
          ]}
          note={<>Source: TikProfitPro product database snapshot. Sample of top-selling products only, so typical (non-top) listings will sell less. Category-level aggregates; no individual products are published.</>}
        />
        <div className="mt-5">
          <DataTable
            caption={`Where ${n} revenue came from`}
            head={["Channel", "Share of revenue"]}
            rows={[["Shoppable videos", row.video], ["LIVE", row.live], ["Shop tab and product cards", `${c.revenue_share_pct.mall}%`]]}
          />
        </div>
        {c.top_subcategory && c.top_subcategory.n / c.n >= 0.5 && (
          <p className="mt-4 text-[14px] text-[#55595F]">
            Note: {c.top_subcategory.n} of the {c.n} products in this sample are {c.top_subcategory.name}, so these figures mostly describe that sub-category.
          </p>
        )}
      </Section>
      <Section title={whatToCheckTitle(c) ?? `Selling ${n} on TikTok Shop: what to check`} bluf={c.slug === "cookware" || c.slug === "cutlery-tableware" ? <WhatToCheckBluf c={c} /> : categoryNote(c)}>
        <WhatToCheckExtra c={c} />
        <CookwareBody c={c} />
        {c.slug !== "cookware" && (parent || kids.length > 0) && (
          <p className="text-[15px] text-[#55595F]">
            {parent && <>Part of <Link className="underline" to={href(categoryPath(parent.slug))}>{displayName(parent)}</Link>. </>}
            {kids.length > 0 && <>Narrower calculators: {kids.map((k, i) => (
              <span key={k.slug}>{i > 0 && ", "}<Link className="underline" to={href(categoryPath(k.slug))}>{displayName(k)}</Link></span>
            ))}.</>}
          </p>
        )}
      </Section>
      <ProfitabilitySection c={c} />
      <CookwareSections c={c} />
    </>
  );
}

export default function ProfitCalculatorTool() {
  const { category: slug } = useParams();
  const category = slug ? findCategory(slug) : undefined;
  if (slug && !category) return <NotFound />;

  const path = category ? categoryPath(category.slug) : PROFIT_TOOL_PATH;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Free tools", path: "/tools" },
    { name: "TikTok Shop profit calculator", path: PROFIT_TOOL_PATH },
    ...(category ? [{ name: displayName(category), path }] : []),
  ];
  const faqs = category
    ? categoryFaqs(category).map((f) => {
        const a = faqAnswer(category, f.q) ?? f.a;
        const more = faqMore(category, f.q);
        const node = faqNode(category, f.q);
        return { ...f, a, ...(more ? { more } : {}), ...(node ? { node } : {}) };
      })
    : PROFIT_TOOL_FAQS;
  const h1 = category ? `${displayName(category)} Profit Calculator for TikTok Shop` : "TikTok Shop Profit Calculator";

  return (
    <ToolLayout crumbs={crumbs}>
      {!category && <ToolHead path={PROFIT_TOOL_PATH} name="TikTok Shop Profit Calculator" description={PROFIT_TOOL_DESCRIPTION} faqs={faqs} crumbs={crumbs} />}
      {category && (
        <SEOHead title={categoryTitle(category)} description={categoryDescription(category)} path={path}
          jsonLd={[calculatorAppLd(h1, categoryDescription(category), path), faqLd(faqs), breadcrumbLd(crumbs)]} />
      )}
      <h1 className="mt-4 text-[36px] md:text-[48px] font-semibold leading-[1.05] tracking-[-0.04em]">{h1}</h1>
      <Bluf>
        {category
          ? <>Enter your supplier cost and shipping to see net profit, margin and break-even ROAS for a {displayName(category)} product. Price and commission start at the median of {category.n} top-selling products in this category; TikTok's referral fee is {VERIFIED_REFERRAL_PCT}%.</>
          : <>Enter your selling price, supplier cost, shipping and creator commission to see net profit per unit, profit margin and break-even ROAS after TikTok Shop's {VERIFIED_REFERRAL_PCT}% US referral fee. Free, no sign-up, updates as you type.</>}
      </Bluf>
      <Calculator key={path} category={category} />
      <ProductsCta extra={category ? productsCtaExtra(category) : undefined} />

      {category ? <CategoryBenchmarks c={category} /> : (
        <>
          <Section id="how-it-works" title="How TikTok Shop profit is calculated"
            bluf={<>Net profit per unit is the selling price minus supplier cost, shipping, the {VERIFIED_REFERRAL_PCT}% referral fee and affiliate commission. Margin is that profit divided by price, and break-even ROAS is price divided by profit, the point where ad spend wipes the profit out.</>}>
            <ol className="list-decimal space-y-2 pl-5 text-[15px] text-[#2A2C30]">
              <li>Referral fee = selling price x {VERIFIED_REFERRAL_PCT}% (TikTok adds buyer-paid shipping to the base).</li>
              <li>Affiliate commission = selling price x your commission rate.</li>
              <li>Net profit per unit = price - supplier cost - shipping - referral fee - commission.</li>
              <li>Profit margin = net profit / price. Break-even ROAS = price / net profit.</li>
            </ol>
            <p className="mt-4 text-[15px] text-[#2A2C30]">
              <a className="underline" href="/templates/tiktok-shop-profit-calculator-template.csv" download>Download the free TikTok Shop profit spreadsheet template</a> (CSV, opens in Excel or Google Sheets). It has the same formulas as this calculator, three worked rows and a column for ad spend per order.
            </p>
          </Section>
          <Section id="ad-spend" title="How much profit is left after TikTok ads?"
            bluf={<>Ads come out of net profit. At {fmtMoney(AD_EX.price)} with a {fmtMoney(AD_EX.cost)} supplier cost, $5 shipping, {VERIFIED_REFERRAL_PCT}% fee and 10% commission, each sale keeps {fmtMoney(AD_EX.r.netProfit)} before ads, so break-even ROAS is {AD_EX.r.breakEvenRoas?.toFixed(2)}. At a ROAS of 3 you spend {fmtMoney(AD_EX.price / 3)} per order and keep {fmtMoney(AD_EX.r.netProfit - AD_EX.price / 3)}.</>}>
            <DataTable caption="Profit per order at different ROAS (example inputs above)" head={["ROAS", "Ad spend per order", "Profit per order after ads", "Margin after ads"]}
              rows={[2, 3, 4, 6].map((roas) => {
                const ad = AD_EX.price / roas;
                const left = AD_EX.r.netProfit - ad;
                return [String(roas), fmtMoney(ad), fmtMoney(left), fmtPct((left / AD_EX.price) * 100)];
              })}
              note={<>ROAS = revenue from ads / ad spend. Below the break-even ROAS every ad-driven order loses money.</>} />
          </Section>
          <Section id="target-profit" title="What price do I need for a target profit or margin?"
            bluf={<>Work backwards from the profit you want: price = (supplier cost + shipping + target profit) / (1 - referral fee % - commission %). With the example costs ({fmtMoney(AD_EX.cost)} supplier, $5 shipping, {VERIFIED_REFERRAL_PCT}% fee, 10% commission), keeping $10 per order before ads needs a price of {fmtMoney(targetPrice(10))}.</>}>
            <DataTable caption="Price needed for a target profit per order (example costs above, before ads)" head={["Target profit per order", "Price needed", "Net margin at that price"]}
              rows={[5, 10, 15].map((t) => { const p = targetPrice(t); return [fmtMoney(t), fmtMoney(p), fmtPct((t / p) * 100)]; })}
              note={<>For a target margin instead of a dollar amount: price = (supplier cost + shipping) / (1 - referral fee % - commission % - target margin %). A 30% net margin on these costs needs {fmtMoney((AD_EX.cost + 5) / (1 - VERIFIED_REFERRAL_PCT / 100 - 0.1 - 0.3))}.</>} />
          </Section>
          <Section id="discounts" title="How do seller discounts change TikTok Shop profit?"
            bluf={<>A discount you fund comes straight out of profit, because your costs stay the same. TikTok charges its referral fee on the price after seller discounts, so the fee shrinks a little, but not enough to offset it. On the {fmtMoney(AD_EX.price)} example, a 20% discount cuts profit per order from {fmtMoney(AD_EX.r.netProfit)} to {fmtMoney(discounted(20).netProfit)}.</>}>
            <DataTable caption="Profit per order at different seller discounts (example inputs above, before ads)" head={["Discount", "Price paid", "Profit per order", "Net margin"]}
              rows={[0, 10, 20, 30].map((d) => { const r = discounted(d); return [`${d}%`, fmtMoney(AD_EX.price * (1 - d / 100)), fmtMoney(r.netProfit), fmtPct(r.marginPct)]; })}
              note={<>Platform-funded coupons work differently: TikTok pays for them, so they don't lower your payout. Check the promotion type in Seller Center before you price a campaign.</>} />
          </Section>
          <Section id="bundles" title="Are bundles more profitable on TikTok Shop?"
            bluf={<>Often, yes, because one shipping label covers several units. A 2-pack of the example product at {fmtMoney(BUNDLE.price)} with one $6 label keeps {fmtMoney(BUNDLE.r.netProfit)} per order, versus {fmtMoney(AD_EX.r.netProfit)} for a single unit, while the buyer pays less per unit than buying two.</>}>
            <p className="text-[15px] text-[#2A2C30]">To check your own bundle, enter the bundle price as the selling price, the combined supplier cost of every unit, and the shipping cost of the single package in the calculator above.</p>
          </Section>
          <Section id="gross-margin" title="What is gross margin vs net margin on TikTok Shop?"
            bluf={<>Gross margin is the selling price minus what the product costs you (supplier cost and shipping), divided by price. Net margin also takes off TikTok's {VERIFIED_REFERRAL_PCT}% referral fee, creator commission and ads. In the example above, gross margin is {fmtPct(((AD_EX.price - AD_EX.cost - 5) / AD_EX.price) * 100)} and net margin before ads is {fmtPct(AD_EX.r.marginPct)}.</>}>
            <p className="text-[15px] text-[#2A2C30]">Use gross margin to compare suppliers and net margin to decide whether a product can pay for creators and ads. This calculator shows net margin.</p>
          </Section>
          <Section id="fees" title="TikTok Shop fees for US sellers in 2026"
            bluf={<>TikTok Shop's own US fee table, updated December 1, 2026, lists a {VERIFIED_REFERRAL_PCT}% referral fee for most categories and 5% for select fine jewelry and Pre-Owned. Reports of an 8% rate are not backed by that table; check your settlement statement for the rate you actually pay.</>}>
            <DataTable caption="US referral fee rates (TikTok Shop Seller University)" head={["Category group", "Referral fee"]}
              rows={[
                ["Most categories (beauty, home, kitchen, pets, electronics, fashion...)", `${VERIFIED_REFERRAL_PCT}%`],
                ["Jewelry: diamond, gold, jade, platinum/carat gold, ruby/sapphire/emerald", "5%"],
                ["All Pre-Owned categories", "5%"],
                ["Listed high-value categories, portion above the threshold (temporary rate ran Oct 30 to Dec 31, 2026 and has ended)", "2.9% (ended)"],
              ]}
              note={<>Refunds: TikTok keeps a refund administration fee of 20% of the referral fee, capped at $5 per SKU (<a className="underline" href={SOURCES.referralFeeUpdate2024.url} target="_blank" rel="noopener">source</a>).</>} />
          </Section>
          <Section id="categories" title="Price and commission benchmarks by category"
            bluf={<>Across {OVERALL.n} top-selling TikTok Shop US products ({DATA_WINDOW}), the median selling price was {fmtMoney(OVERALL.price.median ?? 0)} and the median listed affiliate commission {OVERALL.commission_pct.median}%. {commissionExtremes()}</>}>
            <DataTable
              caption={`Profit margins by category: medians from ${OVERALL.n} top-selling products, with an example margin`}
              head={["Category", "Products (n)", "Median price", "Median commission", "Example margin*"]}
              rows={CATEGORIES.filter((c) => c.level === 1).map((c) => {
                const s = categorySummaryRow(c);
                return [s.name, s.n, s.price, s.commission, fmtPct(exampleMargin(c))];
              })}
              note={<>*Example margin is a worked calculation, not a measured figure: median price and commission, supplier cost set to 25% of price, $5 shipping, {VERIFIED_REFERRAL_PCT}% referral fee, no ads. Categories with fewer than {MIN_SAMPLE} products in the data are not shown. <Link className="underline" to={href("/reports/tiktok-shop-profit-benchmarks")}>Full report and method</Link>.</>}
            />
          </Section>
        </>
      )}

      <FaqBlock faqs={faqs} />
      <SourceList ids={["referralFees", "referralFeeUpdate2024", "affiliateCommission"]}
        extra={<li>Category figures: TikProfitPro product database snapshot, {BENCHMARKS.products.rows} top-selling TikTok Shop US products, sales window {DATA_WINDOW}; medians and quartiles computed by scripts/build-benchmarks.py. Products need at least $10,000 in 30-day sales; categories need at least {MIN_SAMPLE} products.</li>} />
      <HubLinks current={PROFIT_TOOL_PATH} lead={category ? hubLead(category) : undefined} />
    </ToolLayout>
  );
}
