import { ArrowUpRight, Factory, ShoppingBag } from "lucide-react";
import { safeUrl, safeImageSrc } from "@/lib/safeUrl";
import { fmtNum, fmtUsd, leafCategory } from "@/lib/format";
import { isEstimated7d, windowText, revenueFor, unitsFor } from "@/lib/productFormat";
import { CreatorsSection, SuppliersTeaser } from "@/components/ProductUnlock";
import {
  Delta, Drawer, DrawerHeader, LockedName, LockedValue, Price, Stat, StagePill, Thumb,
} from "./ui";
import { adSpendValue, gmvLocked, lockedRow, nameLocked, scoreText } from "@/lib/productRow";

/* eslint-disable @typescript-eslint/no-explicit-any -- product rows are untyped across the app */

export default function ProductDrawer({ product, isFree, freeBlur, creatorsV2, onClose, onSuppliers, onList }: {
  product: any; isFree: boolean; freeBlur: boolean; creatorsV2: boolean;
  onClose: () => void; onSuppliers: (p: any) => void; onList: (p: any) => void;
}) {
  const img = safeImageSrc(product.image_storage_url || product.thumbnail_url);
  const w = Number(product.window_days);
  const short = Number.isFinite(w) && w > 0 && w < 7 ? Math.round(w) : null;
  const locked = gmvLocked(product);
  const hidden = nameLocked(product);
  const gated = lockedRow(product);       // fully locked, or a name-only teaser: no link, no suppliers yet
  const ad = adSpendValue(product);

  return (
    <Drawer onClose={onClose}>
      <DrawerHeader
        onClose={onClose}
        left={<Thumb src={product.image_storage_url || product.thumbnail_url} alt={product.product_name} size={56} />}
        title={hidden ? <LockedName seed={product.id} /> : product.product_name}
        sub={<div className="flex items-center gap-2"><span>{leafCategory(product.category)}</span><StagePill phase={product.trend_phase} /></div>}
      />
      <div className="p-5 space-y-5">
        {img && (
          <img src={img} alt={product.product_name}
            className="w-full max-h-[320px] object-contain rounded-lg border border-border bg-muted/40"
            onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
        )}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-px overflow-hidden rounded-lg border border-border bg-border [&>*]:bg-card">
          <Stat label="Price" value={<Price p={product} />} />
          {locked ? (
            <>
              <Stat label={short ? `Revenue, ${windowText(short)}` : "Revenue, 7 days"}
                value={<LockedValue bucket={product.gmv_bucket} w={64} />} sub={<Delta v={product.gmv_growth_pct} />} />
              <Stat label={short ? `Units, ${windowText(short)}` : "Units, 7 days"} value={<LockedValue bucket={product.units_bucket} w={48} />} />
            </>
          ) : short ? (
            <>
              <Stat label={`Revenue, ${windowText(short)}`} value={fmtUsd(revenueFor(product, short))} sub={<Delta v={product.gmv_growth_pct} />} />
              <Stat label={`Units, ${windowText(short)}`} value={fmtNum(unitsFor(product, short))} />
            </>
          ) : (
            <>
              <Stat label={isEstimated7d(product) ? "Revenue, 7 days (est.)" : "Revenue, 7 days"} value={fmtUsd(product.gmv_7d)} sub={<Delta v={product.gmv_growth_pct} />} />
              <Stat label={isEstimated7d(product) ? "Units, 7 days (est.)" : "Units, 7 days"} value={fmtNum(product.units_sold_7d)} />
            </>
          )}
          <Stat label="Video views" value={locked && product.video_views == null ? (product.video_views_bucket ?? "—") : fmtNum(product.video_views)} />
          <Stat label="Creators" value={locked && product.creator_count == null ? (product.creators_bucket ?? "—") : fmtNum(product.creator_count)} />
          <Stat label="Score" value={scoreText(product)} />
          <Stat label="Ad spend" value={locked ? <LockedValue w={48} /> : ad != null ? fmtUsd(ad) : "—"} />
          <Stat label="Reviews" value={fmtNum(product.review_count)} />
          <Stat label="First seen" value={product.first_seen_at ? new Date(product.first_seen_at).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : "—"} />
        </div>
        {!gated && <div className="flex flex-col sm:flex-row gap-2">
          <button onClick={() => onSuppliers(product)} className="app-btn h-10 flex-1"><Factory className="h-4 w-4" strokeWidth={1.75} /> Find suppliers</button>
          {safeUrl(product.tiktok_product_url) && (
            <a href={safeUrl(product.tiktok_product_url)} target="_blank" rel="noopener noreferrer" className="app-btn-ghost h-10 flex-1">
              TikTok Shop page <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
          <button onClick={() => onList(product)} className="app-btn-ghost h-10 flex-1">
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} /> List product
          </button>
        </div>}
        {gated && (
          <p className="text-[13px] text-muted-foreground">
            {hidden
              ? "The product name, photo, price and TikTok link are hidden on the Free plan. Unlock this product to see it and its suppliers."
              : "Exact price, revenue, the TikTok link and suppliers are locked on the Free plan. Unlock this product to see them."}
          </p>
        )}
        {freeBlur && isFree && product.id && <SuppliersTeaser productId={String(product.id)} />}
        {creatorsV2 && product.id && <CreatorsSection productId={String(product.id)} />}
      </div>
    </Drawer>
  );
}
