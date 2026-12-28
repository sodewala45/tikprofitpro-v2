// Building blocks shared by the free calculator pages: everything here renders to plain HTML on
// the server (no content hidden behind JavaScript), so crawlers see tables, answers and FAQs.
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Faq, Crumb } from "@/seo/schema";
import { href } from "@/seo/site";
import { SOURCES, SOURCES_ACCESSED, type Source } from "@/data/sources";
import { CATEGORIES, categoryPath, displayName } from "@/data/categories";

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[13px] mk-muted">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((c, i) => (
          <li key={c.path} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden>/</span>}
            {i === items.length - 1 ? (
              <span aria-current="page" className="text-[#2A2C30]">{c.name}</span>
            ) : (
              <Link to={href(c.path)} className="hover:underline">{c.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Bottom-line-up-front answer under a heading: 2-3 sentences that stand on their own. */
export function Bluf({ children }: { children: ReactNode }) {
  return <p className="bluf mt-3 rounded-xl bg-[#F5F5F6] px-4 py-3 text-[15px] leading-relaxed text-[#2A2C30]">{children}</p>;
}

export function Section({ id, title, bluf, children }: { id?: string; title: string; bluf?: ReactNode; children?: ReactNode }) {
  return (
    <section id={id} className="mt-14">
      <h2 className="text-[26px] md:text-[30px] font-semibold tracking-[-0.03em] text-[#0B0B0C]">{title}</h2>
      {bluf && <Bluf>{bluf}</Bluf>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function DataTable({ caption, head, rows, note }: { caption: ReactNode; head: string[]; rows: (string | number)[][]; note?: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#E9E9EC]">
      <table className="w-full min-w-[560px] text-left text-[14px]">
        <caption className="px-4 pt-4 text-left text-[13px] font-medium text-[#55595F] caption-top">{caption}</caption>
        <thead>
          <tr className="border-b border-[#ECECEE]">
            {head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium text-[#55595F]">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-[#F1F1F3] last:border-0">
              {r.map((v, j) => (j === 0
                ? <th key={j} scope="row" className="px-4 py-3 font-medium text-[#0B0B0C]">{v}</th>
                : <td key={j} className="px-4 py-3 mk-num text-[#2A2C30]">{v}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
      {note && <p className="px-4 pb-4 text-[12px] mk-muted">{note}</p>}
    </div>
  );
}

export function FaqBlock({ faqs, title = "Frequently asked questions" }: { faqs: Faq[]; title?: string }) {
  return (
    <section id="faq" className="mt-14">
      <h2 className="text-[26px] md:text-[30px] font-semibold tracking-[-0.03em] text-[#0B0B0C]">{title}</h2>
      <div className="mt-5 divide-y divide-[#ECECEE] border-y border-[#ECECEE]">
        {faqs.map((f) => (
          <details key={f.q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[16px] font-medium text-[#0B0B0C] [&::-webkit-details-marker]:hidden">
              <h3 className="text-[16px] font-medium">{f.q}</h3>
              <span aria-hidden className="text-xl leading-none text-[#6B6F76] transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="pb-4 text-[15px] leading-relaxed text-[#55595F]">
              {f.node ?? f.a}
              {f.more && <>{" "}{f.more.text}{" "}<Link to={href(f.more.path)} className="underline">{f.more.label}</Link>.</>}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function NumberField({ id, label, value, onChange, hint, step = "any", suffix }: {
  id: string; label: string; value: string; onChange: (v: string) => void; hint?: ReactNode; step?: string; suffix?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[14px] font-medium text-[#2A2C30]">{label}</label>
      <div className="relative mt-1">
        <input id={id} name={id} type="number" inputMode="decimal" step={step} min="0" value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-11 w-full rounded-xl border border-[#E1E1E5] bg-white px-3 pr-10 text-[15px] mk-num outline-none focus:border-[#0B0B0C]" />
        {suffix && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[13px] mk-muted">{suffix}</span>}
      </div>
      {hint && <p className="mt-1 text-[12px] mk-muted">{hint}</p>}
    </div>
  );
}

export function Stat({ label, value, tone }: { label: string; value: string; tone?: "good" | "bad" }) {
  const color = tone === "good" ? "text-[#0F7B3F]" : tone === "bad" ? "text-[#B42318]" : "text-[#0B0B0C]";
  return (
    <div className="rounded-xl bg-[#F5F5F6] p-4">
      <div className="text-[12px] mk-muted">{label}</div>
      <div className={`mt-1 text-[24px] font-semibold tracking-[-0.02em] mk-num ${color}`} aria-live="polite">{value}</div>
    </div>
  );
}

/** CTA to the product list. Copy is deliberately non-numeric: the live product count is not verified here. */
export function ProductsCta({ extra }: { extra?: ReactNode } = {}) {
  return (
    <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-[#0B0B0C] p-5 text-white sm:flex-row sm:items-center sm:justify-between">
      <p className="text-[15px] leading-snug">
        <strong className="font-semibold">Need a product to run the numbers on?</strong>{extra ? <> Browse trending TikTok Shop products with supplier links and margin estimates{extra}</> : " Browse trending TikTok Shop products with supplier links and margin estimates."}
      </p>
      <Link to="/products" className="inline-flex h-11 shrink-0 items-center justify-center rounded-full bg-white px-5 text-[14px] font-medium text-[#0B0B0C] hover:bg-white/90">
        Browse trending products
      </Link>
    </div>
  );
}

export const TOOL_LINKS: { path: string; label: string; blurb: ReactNode }[] = [
  { path: "/tools/tiktok-shop-profit-calculator", label: "TikTok Shop profit calculator", blurb: <>Net profit, margin and break-even ROAS after the <Link to={href("/blog/tiktok-shop-fees-us-sellers")} className="underline underline-offset-2 hover:text-[#0B0B0C]">6% TikTok Shop seller fee</Link>.</> },
  { path: "/tools/tiktok-affiliate-commission-calculator", label: "Affiliate commission calculator", blurb: "What a creator earns from views, conversion and commission." },
  { path: "/tools/tiktok-money-calculator", label: "TikTok money calculator", blurb: "Creator Rewards and sponsored-post estimates from views." },
  { path: "/tools/tiktok-engagement-rate-calculator", label: "Engagement rate calculator", blurb: "Engagement rate with follower-tier benchmarks." },
];

/** Hub-and-spoke internal links: every calculator, the category pages, the report and the blog. */
export function HubLinks({ current, lead }: { current: string; lead?: { path: string; label: string; blurb: ReactNode } }) {
  return (
    <section className="mt-16 rounded-2xl border border-[#E9E9EC] p-6" aria-labelledby="hub-title">
      <h2 id="hub-title" className="text-[20px] font-semibold tracking-[-0.02em]">More free TikTok Shop tools and guides</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {lead && (
          <li>
            <Link to={href(lead.path)} className="font-medium text-[#0B0B0C] underline-offset-2 hover:underline">{lead.label}</Link>
            <span className="block text-[13px] mk-muted">{lead.blurb}</span>
          </li>
        )}
        {TOOL_LINKS.filter((t) => t.path !== current).map((t) => (
          <li key={t.path}>
            <Link to={href(t.path)} className="font-medium text-[#0B0B0C] underline-offset-2 hover:underline">{t.label}</Link>
            <span className="block text-[13px] mk-muted">{t.blurb}</span>
          </li>
        ))}
        <li>
          <Link to={href("/reports/tiktok-shop-profit-benchmarks")} className="font-medium text-[#0B0B0C] underline-offset-2 hover:underline">TikTok Shop profit benchmark report</Link>
          <span className="block text-[13px] mk-muted">Prices, commissions and channel mix by category, with method and sources.</span>
        </li>
        {current !== "/trending" && (
          <li>
            <Link to={href("/trending")} className="font-medium text-[#0B0B0C] underline-offset-2 hover:underline">Trending TikTok Shop products this week</Link>
            <span className="block text-[13px] mk-muted">This week's US best sellers by 7-day sales, with an example margin check.</span>
          </li>
        )}
        <li>
          <Link to={href("/blog")} className="font-medium text-[#0B0B0C] underline-offset-2 hover:underline">TikTok Shop seller guides</Link>
          <span className="block text-[13px] mk-muted">Guides from the TikProfitPro Data Research Team.</span>
        </li>
      </ul>
      <p className="mt-5 text-[15px] leading-relaxed text-[#2A2C30]">
        <strong>Ready to go further?</strong>{" "}
        <Link to={href("/")} className="font-medium underline underline-offset-2 hover:text-[#0B0B0C]">Sign up or start a free plan</Link>
        {" "}to research trending products, check margins and find suppliers.
      </p>
      <h3 className="mt-6 text-[15px] font-semibold">Profit calculator by category</h3>
      <ul className="mt-2 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <li key={c.slug}>
            <Link to={href(categoryPath(c.slug))} className="inline-block rounded-full border border-[#E9E9EC] px-3 py-1 text-[13px] hover:border-[#0B0B0C]">{displayName(c)}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function SourceList({ ids, extra }: { ids: (keyof typeof SOURCES)[]; extra?: ReactNode }) {
  return (
    <section className="mt-12" aria-labelledby="sources-title">
      <h2 id="sources-title" className="text-[18px] font-semibold">Sources and method</h2>
      <ul className="mt-3 space-y-2 text-[13px] leading-relaxed text-[#55595F]">
        {extra}
        {ids.map((id) => {
          const s: Source = SOURCES[id];
          return (
            <li key={s.id}>
              <a href={s.url} rel="noopener" target="_blank" className="text-[#0B0B0C] underline underline-offset-2">{s.label}</a>
              {s.note ? `: ${s.note}` : ""} Accessed {SOURCES_ACCESSED}.
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export const EMBED_SNIPPET = `<iframe src="https://tikprofitpro.shop/embed/profit-calculator/" title="TikTok Shop profit calculator" width="100%" height="620" style="border:0;max-width:640px" loading="lazy"></iframe>
<p style="font-size:12px;margin:4px 0 0">Free <a href="https://tikprofitpro.shop/tools/tiktok-shop-profit-calculator/">TikTok Shop profit calculator</a> by TikProfitPro</p>`;

export function EmbedCodeButton() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMBED_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* the textarea stays selectable */ }
  };
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="mk-btn-secondary !h-10 !px-4 !text-[14px]">Copy embed code</button>
      </DialogTrigger>
      <DialogContent className="bg-white text-[#0B0B0C] sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Embed this calculator</DialogTitle>
          <DialogDescription>Paste this into your blog, Substack or site. It's free; please keep the credit line.</DialogDescription>
        </DialogHeader>
        <textarea readOnly value={EMBED_SNIPPET} rows={6} onFocus={(e) => e.currentTarget.select()}
          className="w-full rounded-xl border border-[#E1E1E5] p-3 font-mono text-[12px]" aria-label="Embed code" />
        <button type="button" onClick={copy} className="mk-btn-primary !h-10">{copied ? "Copied" : "Copy code"}</button>
      </DialogContent>
    </Dialog>
  );
}
