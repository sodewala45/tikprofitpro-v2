/* Small building blocks shared by the research tabs and drawers (Products page). */
import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { Lock, Package, X, ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { track } from "@/lib/track";
import { safeImageSrc } from "@/lib/safeUrl";
import { displayPrice, isEstimated7d, normalizeStage } from "@/lib/productFormat";
import { fmtPct, bandFloor } from "@/lib/format";
import { STAGE, exactScore } from "@/lib/productRow";
import { pageWindow } from "@/lib/productPaging";
import { useServerConfig } from "@/hooks/useServerConfig";

/* eslint-disable @typescript-eslint/no-explicit-any -- product rows are untyped across the app */

/* ─────────────── values ─────────────── */

// Price: a cents-looking value is read as dollars when the sales data agrees; anything else shows "—".
export const Price = ({ p }: { p: any }) => {
  // Locked (Free) rows get a range from the API instead of the exact price.
  if (p?.name_locked || p?.teaser) return p.price_band
    ? <span className="text-muted-foreground" title="Price range. Unlock to see the exact price.">{p.price_band}</span>
    : <span className="text-muted-foreground">—</span>;
  const v = displayPrice(p);
  return v == null
    ? <span className="text-muted-foreground" title="Price not available for this product">—</span>
    : <>${v.toFixed(2)}</>;
};

// Marks 7-day figures that were extrapolated from a shorter window (FastMoss exports are 1 day).
export const Est = ({ p }: { p: any }) =>
  isEstimated7d(p) ? <span className="ml-1 text-[10px] font-normal text-muted-foreground" title="Estimated: scaled up from a shorter sales window">est.</span> : null;

export const Delta = ({ v }: { v: any }) => {
  const t = fmtPct(v);
  if (!t) return null;
  return <div className={`text-[11px] tabular-nums ${Number(v) > 0 ? "app-up" : "app-down"}`}>{t}</div>;
};

/** A neutral placeholder bar: shows "there is a value here" without inventing one. */
export const SkeletonBar = ({ w = 40 }: { w?: number }) => (
  <span aria-hidden className="inline-block h-2.5 rounded-sm bg-muted-foreground/20 align-middle" style={{ width: w }} />
);

/**
 * A value locked on the Free plan. Shows the real coarse bucket the API sent (e.g. "$100K+") when there
 * is one, otherwise a skeleton bar. Never a made-up number.
 */
export const LockedValue = ({ bucket, w, hint, to = "/pricing" }: { bucket?: string | null; w?: number; hint?: string; to?: string }) => (
  <Link to={to} onClick={e => e.stopPropagation()} title={hint ?? "Locked on the Free plan. Upgrade to see the exact number."}
    className="inline-flex items-center gap-1 align-middle text-foreground/80 hover:text-foreground">
    {bucket ? <span className="tabular-nums">{bucket}</span> : <SkeletonBar w={w} />}
    <Lock className="h-3 w-3 shrink-0 text-muted-foreground" strokeWidth={1.75} />
    <span className="sr-only">Locked</span>
  </Link>
);

// Placeholder words for a locked name. The API sends no name, so these are made up and blurred on screen:
// it reads like a hidden title instead of an empty grey bar (owner, 2026-12-10: "not looking good").
const FAKE_NAMES = [
  "Premium Soft Everyday Bundle Set", "Portable Mini Rechargeable Gadget", "Waterproof Long Lasting Formula",
  "Cozy Oversized Home Collection", "Stainless Kitchen Essentials Kit", "Viral Glow Daily Care Serum",
  "Compact Travel Organizer Pack", "Lightweight Breathable Fit Style",
];
const fakeName = (seed?: string) => {
  let h = 0;
  for (const c of String(seed ?? "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return FAKE_NAMES[h % FAKE_NAMES.length];
};

/** Name of a locked (Free) product: a blurred placeholder title plus a lock, never the real name. */
export const LockedName = ({ seed }: { seed?: string }) => (
  <span className="inline-flex items-center gap-1.5 text-foreground/80" title="Unlock to see the product name">
    <Lock className="h-3.5 w-3.5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
    <span aria-hidden className="select-none blur-[5px] pointer-events-none">{fakeName(seed)}</span>
    <span className="sr-only">Locked product</span>
  </span>
);

/** Score bar with the exact score, or the band the server sent for a blurred row. */
export const Score = ({ p }: { p: any }) => {
  const exact = exactScore(p);
  const band = typeof p?.virality_band === "string" ? p.virality_band : null;
  if (exact == null && band) {
    const floor = bandFloor(band) ?? 0;
    return (
      <div className="flex items-center justify-end gap-2" title="Score range on the Free plan">
        <div className="h-1 w-10 rounded-full bg-muted overflow-hidden">
          <div className="h-full rounded-full bg-foreground/40" style={{ width: `${Math.max(10, floor)}%` }} />
        </div>
        <span className="min-w-6 text-right tabular-nums">{band}</span>
      </div>
    );
  }
  const n = Math.max(0, Math.min(100, exact ?? 0));
  return (
    <div className="flex items-center justify-end gap-2">
      <div className="h-1 w-10 rounded-full bg-muted overflow-hidden">
        <div className="h-full rounded-full bg-foreground/70" style={{ width: `${n}%` }} />
      </div>
      <span className="w-6 text-right tabular-nums">{n}</span>
    </div>
  );
};

/* ─────────────── stage ─────────────── */

export const StagePill = ({ phase }: { phase?: string }) => {
  // DB values are v1 names (hot/rising/watch/pass); normalizeStage maps them to these keys.
  const s = STAGE[normalizeStage(phase)] ?? STAGE.unknown;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[12px] font-medium whitespace-nowrap" style={{ color: s.text, background: s.bg }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.dot }} />
      {s.label}
    </span>
  );
};

/* ─────────────── layout pieces ─────────────── */

export const Thumb = ({ src: rawSrc, alt, size = 40 }: { src?: string; alt: string; size?: number }) => {
  const [broken, setBroken] = useState(false);
  const src = safeImageSrc(rawSrc);
  return src && !broken ? (
    <img src={src} alt={alt} onError={() => setBroken(true)} loading="lazy"
      className="rounded-md object-cover shrink-0 border border-border bg-muted" style={{ width: size, height: size }} />
  ) : (
    <div className="rounded-md shrink-0 border border-border bg-muted flex items-center justify-center text-muted-foreground" style={{ width: size, height: size }}>
      <Package className="h-4 w-4" strokeWidth={1.5} />
    </div>
  );
};

/** Product list sorts the server can apply (GET /products ?sort=): see SORT_PARAM in lib/productPaging. */
export type SortKey = "virality" | "gmv" | "growth" | "launched";

export const SortTh = ({ k, label, sort, dir, onSort, className = "" }: {
  k: SortKey; label: string; sort: SortKey; dir: "desc" | "asc"; onSort: (k: SortKey) => void; className?: string;
}) => (
  <th className={`app-th app-num cursor-pointer hover:text-foreground ${sort === k ? "text-foreground" : ""} ${className}`} onClick={() => onSort(k)}>
    <span className="inline-flex items-center gap-1">
      {label}
      {sort === k && (dir === "desc" ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />)}
    </span>
  </th>
);

export const Drawer = ({ onClose, children, width = 560 }: { onClose: () => void; children: ReactNode; width?: number }) => createPortal(
  <div className="fixed inset-0 z-50 flex justify-end bg-black/20" onClick={onClose}>
    <div className="h-full w-full bg-card border-l border-border overflow-y-auto shadow-[0_0_0_1px_rgba(0,0,0,0.02),-12px_0_32px_-12px_rgba(0,0,0,0.12)] animate-in slide-in-from-right duration-200"
      style={{ maxWidth: width }} onClick={e => e.stopPropagation()}>
      {children}
    </div>
  </div>,
  document.body
);

export const DrawerHeader = ({ title, sub, onClose, left }: { title: ReactNode; sub?: ReactNode; onClose: () => void; left?: ReactNode }) => (
  <div className="sticky top-0 z-10 bg-card border-b border-border px-5 py-4 flex items-start gap-3">
    {left}
    <div className="min-w-0 flex-1">
      <h2 className="text-[15px] font-semibold leading-snug text-foreground line-clamp-2">{title}</h2>
      {sub && <div className="mt-1 text-[12px] text-muted-foreground">{sub}</div>}
    </div>
    <button onClick={onClose} aria-label="Close" className="h-8 w-8 -mr-1 inline-flex items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
      <X className="h-4 w-4" />
    </button>
  </div>
);

export const Stat = ({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) => (
  <div className="px-4 py-3">
    <div className="text-[12px] text-muted-foreground">{label}</div>
    <div className="mt-0.5 text-[18px] font-semibold tabular-nums text-foreground">{value}</div>
    {sub}
  </div>
);

export const Empty = ({ children }: { children: ReactNode }) => (
  <div className="py-14 text-center text-[13px] text-muted-foreground">{children}</div>
);

export const SearchBox = ({ value, onChange, placeholder, className = "sm:w-72" }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) => (
  <div className={`relative w-full ${className}`}>
    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
    <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      className="h-8 w-full rounded-md border border-border bg-card pl-8 pr-3 text-[13px] outline-none placeholder:text-muted-foreground focus:border-foreground/40" />
  </div>
);

/** Upgrade prompt row. The default button shows the Pro price the API sends (`price`, else /me's). */
export const UpgradeRow = ({ text, cta, price, from = "products_row" }: { text: string; cta?: string; price?: string; from?: string }) => {
  const { offers } = useServerConfig();
  const proPrice = price ?? offers.pro_price_label;
  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-t border-border bg-muted/40 px-4 py-3">
      <div className="flex items-center gap-2 text-[13px] text-foreground">
        <Lock className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.75} /> {text}
      </div>
      <Link to="/pricing" onClick={() => track("upgrade_click", { from })} className="app-btn">{cta ?? `Upgrade to Pro · ${proPrice}`}</Link>
    </div>
  );
};

/** Windowed pager: ‹ 1 … 4 5 6 … 20 ›. Works without a known total (older API): one page ahead. */
export const Pager = ({ page, totalPages, hasMore, firstRow, shown, total, onPage }: {
  page: number; totalPages: number | null; hasMore: boolean; firstRow: number; shown: number; total: number | null; onPage: (p: number) => void;
}) => (
  <div className="flex items-center justify-between border-t border-border px-4 py-2.5">
    <span className="text-[12px] text-muted-foreground tabular-nums">
      {shown > 0 ? `${firstRow + 1}–${firstRow + shown}` : "0"}{total != null ? ` of ${total.toLocaleString()}` : ""}
    </span>
    <nav aria-label="Pages" className="flex items-center gap-1">
      <button aria-label="Previous page" disabled={page === 1} onClick={() => onPage(Math.max(1, page - 1))} className="app-btn-ghost h-7 w-7 px-0"><ChevronLeft className="h-3.5 w-3.5" /></button>
      {pageWindow(page, totalPages, hasMore).map((n, i) => n === "…" ? (
        <span key={`gap${i}`} className="px-1 text-[12px] text-muted-foreground">…</span>
      ) : (
        <button key={n} onClick={() => onPage(n)} aria-current={n === page ? "page" : undefined}
          className={`h-7 min-w-7 rounded-md px-2 text-[12px] tabular-nums ${n === page ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted"}`}>{n}</button>
      ))}
      <button aria-label="Next page" disabled={!hasMore} onClick={() => onPage(page + 1)} className="app-btn-ghost h-7 w-7 px-0"><ChevronRight className="h-3.5 w-3.5" /></button>
    </nav>
  </div>
);
