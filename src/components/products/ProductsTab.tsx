import { Link } from "react-router-dom";
import { Loader2, Lock, ChevronDown, ArrowDown, ArrowUp } from "lucide-react";
import { track } from "@/lib/track";
import { isApiError } from "@/lib/api";
import { fmtNum, fmtUsd, leafCategory } from "@/lib/format";
import { isEstimated7d, windowText } from "@/lib/productFormat";
import { STAGE, gmvLocked, isNewProduct, lockedRow, nameLocked, rowFigures } from "@/lib/productRow";
import { ADDED, type ProductList } from "@/hooks/useProductList";
import {
  Delta, Empty, Est, LockedName, LockedValue, Pager, Price, Score, SearchBox, SortTh, StagePill, Thumb, UpgradeRow,
  type SortKey,
} from "./ui";

/** Sorts the server applies to the whole list. Free never sorts by revenue (it is locked). */
const SORTS: { k: SortKey; label: string; paidOnly?: boolean }[] = [
  { k: "virality", label: "Score" },
  { k: "gmv", label: "Revenue", paidOnly: true },
  { k: "growth", label: "Growth" },
  { k: "launched", label: "Launch date" },
];

/* eslint-disable @typescript-eslint/no-explicit-any -- product rows are untyped across the app */

export default function ProductsTab({ list, onOpen, onSuppliers }: {
  list: ProductList; onOpen: (p: any) => void; onSuppliers: (p: any) => void;
}) {
  const { items, rows, isFree, planKnown, config, total, catalogueSize } = list;
  const { win, winShort, revVal, unitsVal } = rowFigures(items);
  const freeLimit = config.limits.free_limit;
  const blurOn = config.features.free_blur;
  // A revenue total only means something when the whole list is on screen and nothing is locked.
  const wholeList = total != null && total === items.length;
  const totalGmv = wholeList ? rows.reduce((s, p) => s + (revVal(p) || 0), 0) : 0;
  const filtered = list.added !== "all" || list.stage !== "all";

  return (
    <div className="app-panel overflow-hidden">
      {/* Filter bar */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-2 border-b border-border p-3">
        {!planKnown ? (
          <div className="h-8 w-full lg:w-72 rounded-md bg-muted animate-pulse" aria-hidden />
        ) : isFree ? (
          <Link to="/pricing" onClick={() => track("upgrade_click", { from: "products_search" })} className="relative flex h-8 w-full lg:w-72 items-center rounded-md border border-dashed border-border bg-muted/40 pl-8 pr-3 text-[13px] text-muted-foreground hover:text-foreground"
            title={`Search is on Pro. The Free plan shows the top ${freeLimit} products.`}>
            <Lock className="absolute left-2.5 h-3.5 w-3.5" strokeWidth={1.75} /> Upgrade to search
          </Link>
        ) : (
          <SearchBox value={list.search} onChange={list.setSearch} placeholder="Search product names" className="lg:w-72" />
        )}
        <div className="flex flex-wrap items-center gap-2">
          <label className="app-chip relative pr-7" title="TikTok Shop launch date; products without one are left out">
            <span className="text-muted-foreground">Launched</span>
            <select value={list.added} onChange={e => list.setAdded(e.target.value)} className="appearance-none bg-transparent outline-none cursor-pointer">
              {ADDED.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-muted-foreground" />
          </label>
          <div className="app-chip gap-1">
            <label className="relative inline-flex items-center gap-1 pr-5">
              <span className="text-muted-foreground">Sort</span>
              <select aria-label="Sort by" value={list.sort} onChange={e => list.onSort(e.target.value as SortKey)}
                className="appearance-none bg-transparent outline-none cursor-pointer">
                {SORTS.filter(o => !(o.paidOnly && isFree)).map(o => <option key={o.k} value={o.k}>{o.label}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-muted-foreground" />
            </label>
            <button type="button" aria-label={list.dir === "desc" ? "Sorted high to low" : "Sorted low to high"}
              title={list.dir === "desc" ? "High to low (click to reverse)" : "Low to high (click to reverse)"}
              onClick={list.toggleDir} className="text-muted-foreground hover:text-foreground">
              {list.dir === "desc" ? <ArrowDown className="h-3.5 w-3.5" /> : <ArrowUp className="h-3.5 w-3.5" />}
            </button>
          </div>
          <div className="inline-flex h-8 items-center rounded-md border border-border p-0.5">
            {list.stageOptions.map(s => (
              <button key={s} onClick={() => list.setStage(s)}
                className={`h-full rounded px-2.5 text-[12px] font-medium transition-colors ${
                  list.stage === s ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"}`}>
                {s === "all" ? "All stages" : (STAGE[s] ?? STAGE.unknown).label}
              </button>
            ))}
          </div>
        </div>
        <div className="lg:ml-auto text-[12px] text-muted-foreground tabular-nums whitespace-nowrap">
          <span className="text-foreground font-medium">{(total ?? items.length).toLocaleString()}{total == null && list.hasMore ? "+" : ""}</span> products
          {blurOn && isFree && catalogueSize ? <> of {catalogueSize.toLocaleString()}</> : null}
          {totalGmv > 0 && !rows.some(gmvLocked) && <> · <span className="text-foreground font-medium">{fmtUsd(totalGmv)}</span> revenue, {win ? windowText(win) : `7 days${rows.some(isEstimated7d) ? " (est.)" : ""}`}</>}
        </div>
      </div>

      {list.isLoading ? (
        <div className="flex items-center justify-center py-16"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
      ) : list.error ? (
        isApiError(list.error) && list.error.kind === "upgrade" ? (
          <UpgradeRow price={config.offers.pro_price_label} text={list.error.message} />
        ) : isApiError(list.error) && ["rate_limit", "auth", "forbidden"].includes(list.error.kind) ? (
          <Empty>{list.error.message}</Empty>
        ) : (
          <Empty>Products didn't load. Refresh the page to try again.</Empty>
        )
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-border bg-muted/40">
                <tr>
                  <th className="app-th w-10 text-center">#</th>
                  <th className="app-th">Product</th>
                  {/* Price, units, views and creators have no server sort: plain headers. */}
                  <th className="app-th app-num">Price</th>
                  {isFree
                    ? <th className="app-th app-num">{`Revenue ${winShort}`}</th>
                    : <SortTh k="gmv" label={`Revenue ${winShort}`} sort={list.sort} dir={list.dir} onSort={list.onSort} />}
                  <th className="app-th app-num">{`Units ${winShort}`}</th>
                  <th className="app-th app-num hidden xl:table-cell">Video views</th>
                  <th className="app-th app-num hidden lg:table-cell">Creators</th>
                  <SortTh k="virality" label="Score" sort={list.sort} dir={list.dir} onSort={list.onSort} />
                  <th className="app-th">Stage</th>
                  <th className="app-th w-[96px]" />
                </tr>
              </thead>
              <tbody className={list.isPlaceholderData ? "opacity-60 transition-opacity" : undefined}>
                {rows.map((p, i) => (
                  <tr key={p.id ?? i} onClick={() => onOpen(p)}
                    className="group border-b border-border last:border-0 hover:bg-muted/40 cursor-pointer">
                    <td className="app-td text-center text-muted-foreground tabular-nums">{list.firstRow + i + 1}</td>
                    <td className="app-td max-w-[420px]">
                      <div className="flex items-center gap-3">
                        <Thumb src={p.image_storage_url || p.thumbnail_url} alt={p.product_name} />
                        <div className="min-w-0">
                          <div className="line-clamp-1 font-medium text-foreground">{nameLocked(p) ? <LockedName seed={p.id} /> : p.product_name}</div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[12px] text-muted-foreground">
                            <span className="truncate">{leafCategory(p.category) || "Uncategorised"}</span>
                            {isNewProduct(p, 30) && <span className="shrink-0 rounded bg-muted px-1.5 text-[11px] text-foreground">New</span>}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="app-td app-num"><Price p={p} /></td>
                    <td className="app-td app-num font-medium text-foreground">{gmvLocked(p)
                      ? <LockedValue bucket={p.gmv_bucket} w={44} hint={p.gmv_bucket ? `Revenue range: ${p.gmv_bucket}. Upgrade to see the exact revenue.` : undefined} />
                      : <>{fmtUsd(revVal(p))}{!win && <Est p={p} />}</>}<Delta v={p.gmv_growth_pct} /></td>
                    <td className="app-td app-num">{gmvLocked(p) ? <LockedValue bucket={p.units_bucket} w={32} hint={p.units_bucket ? `Units sold: ${p.units_bucket}. Upgrade to see the exact number.` : undefined} /> : <>{fmtNum(unitsVal(p))}{!win && <Est p={p} />}</>}</td>
                    <td className="app-td app-num hidden xl:table-cell">{gmvLocked(p) && p.video_views == null ? (p.video_views_bucket ?? "—") : fmtNum(p.video_views)}</td>
                    <td className="app-td app-num hidden lg:table-cell">{gmvLocked(p) && p.creator_count == null ? (p.creators_bucket ?? "—") : fmtNum(p.creator_count)}</td>
                    <td className="app-td app-num"><Score p={p} /></td>
                    <td className="app-td"><StagePill phase={p.trend_phase} /></td>
                    <td className="app-td text-right">
                      <button onClick={e => { e.stopPropagation(); if (lockedRow(p)) { onOpen(p); } else { onSuppliers(p); } }} className="app-btn-ghost h-7 px-2.5 text-[12px] opacity-80 group-hover:opacity-100">
                        {lockedRow(p) ? "Unlock" : "Suppliers"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && (
              <Empty>{filtered ? "No products match these filters." : "No products found."}</Empty>
            )}
          </div>

          {/* Mobile list */}
          <div className="md:hidden divide-y divide-border">
            {rows.map((p, i) => (
              <button key={p.id ?? i} onClick={() => onOpen(p)} className="w-full text-left px-3 py-3 flex gap-3 active:bg-muted/40">
                <Thumb src={p.image_storage_url || p.thumbnail_url} alt={p.product_name} size={48} />
                <div className="min-w-0 flex-1">
                  <div className="line-clamp-2 text-[13px] font-medium text-foreground">{nameLocked(p) ? <LockedName seed={p.id} /> : p.product_name}</div>
                  <div className="mt-1.5 flex items-center gap-3 text-[12px] tabular-nums text-muted-foreground">
                    <span className="text-foreground"><Price p={p} /></span>
                    {gmvLocked(p) ? <span className="inline-flex items-center gap-1"><LockedValue bucket={p.gmv_bucket} w={36} /> / {winShort}</span>
                      : <span>{fmtUsd(revVal(p))} / {winShort}{!win && isEstimated7d(p) ? " est." : ""}</span>}
                    <StagePill phase={p.trend_phase} />
                  </div>
                </div>
              </button>
            ))}
            {rows.length === 0 && <Empty>No products found.</Empty>}
          </div>

          {isFree && planKnown && (blurOn && catalogueSize
            ? <UpgradeRow price={config.offers.pro_price_label} text={items.some(p => !gmvLocked(p))
              ? `You're seeing ${items.length} of ${catalogueSize} products. Revenue is shown for the top ${items.filter(p => !gmvLocked(p)).length}.`
              : `You're seeing ${items.length} of ${catalogueSize} products, locked. Unlock one for ${config.offers.unlock?.price_label ?? "$1"}, or go Pro to see them all.`} cta={`See all ${catalogueSize}`} />
            : <UpgradeRow price={config.offers.pro_price_label} text={`The Free plan shows the top ${freeLimit} products. Pro unlocks the full list and search.`} />)}

          {(list.page > 1 || list.hasMore) && (
            <Pager page={list.page} totalPages={list.totalPages} hasMore={list.hasMore} firstRow={list.firstRow}
              shown={items.length} total={total} onPage={list.setPage} />
          )}
        </>
      )}
    </div>
  );
}
