/* Product-row helpers shared by the research tabs and drawers (display logic, no React). */
import { commonWindowDays, revenueFor, unitsFor } from "@/lib/productFormat";
import { bandFloor } from "@/lib/format";

/* eslint-disable @typescript-eslint/no-explicit-any -- product rows are untyped across the app */


/** Free blur: the API sent no revenue for this row. The server decides; there is no client flag. */
export const gmvLocked = (p: any) => p?.gmv_locked === true;
/** Free rows with the blur on: the API sends no name, photo, exact price or TikTok link (2026-12-05). */
export const nameLocked = (p: any) => p?.name_locked === true;
/** Free teaser rows (2026-12-10): name and photo shown, everything else still locked (no link, shop, suppliers). */
export const teaserRow = (p: any) => p?.teaser === true;
/** Any Free row that still needs the unlock: fully locked or a name-only teaser. */
export const lockedRow = (p: any) => nameLocked(p) || teaserRow(p);

/** Exact score, or null when the server sent only a band (blurred Free rows). */
export const exactScore = (p: any): number | null => {
  if (p?.virality_score == null || p.virality_score === "") return null;
  const n = Number(p.virality_score);
  return Number.isFinite(n) ? n : null;
};

/** Sort value for the score: the exact score, else the band's lower bound. */
export const scoreSortValue = (p: any): number => exactScore(p) ?? bandFloor(p?.virality_band) ?? 0;

export const isNewProduct = (product: any, days: number | null) => {
  if (!days) return false;
  // launch_date = when the product went on sale on TikTok Shop. created_at is only when it
  // entered our DB, which is the same moment for every product in a fresh import.
  const raw = product.launch_date || product.first_seen_at || product.created_at || product.date_added;
  if (!raw || typeof raw !== "string") return false;
  const createdAt = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? new Date(`${raw}T00:00:00Z`)
    : new Date(raw.includes("T") ? raw : raw.replace(" ", "T") + "Z");
  const t = createdAt.getTime();
  return Number.isFinite(t) && (Date.now() - t) / 86_400_000 <= days;
};

// Data-quality guard: hide values that are clearly ingestion errors instead of showing them as facts.
export const adSpendValue = (p: any): number | null => {
  const v = Number(p?.ad_spend);
  if (!Number.isFinite(v) || v <= 0) return null;
  if (Number(p?.video_views) > 0 && v === Number(p.video_views)) return null; // known ingestion bug
  return v;
};

/** "72/100", or the band ("65-79") for a blurred row. */
export const scoreText = (p: any): string => {
  const exact = exactScore(p);
  if (exact != null) return `${exact}/100`;
  return typeof p?.virality_band === "string" && p.virality_band ? p.virality_band : "0/100";
};

// Stages written by import_kalodata.py v2 (from real week-over-week history).
// hot/watch/stable are kept so rows from the old importer still render.
export const STAGE: Record<string, { label: string; text: string; bg: string; dot: string }> = {
  emerging:  { label: "Emerging",  text: "#6941C6", bg: "#F4F3FF", dot: "#7A5AF8" },
  rising:    { label: "Rising",    text: "#067647", bg: "#ECFDF3", dot: "#12B76A" },
  peaking:   { label: "Peaking",   text: "#B54708", bg: "#FFFAEB", dot: "#F79009" },
  saturated: { label: "Saturated", text: "#B42318", bg: "#FEF3F2", dot: "#F04438" },
  unknown:   { label: "New data",  text: "#475467", bg: "#F2F4F7", dot: "#98A2B3" },
  hot:       { label: "Hot",       text: "#B42318", bg: "#FEF3F2", dot: "#F04438" },
  watch:     { label: "Watch",     text: "#B54708", bg: "#FFFAEB", dot: "#F79009" },
  stable:    { label: "Stable",    text: "#475467", bg: "#F2F4F7", dot: "#98A2B3" },
};

/** Revenue / units for a row: the shared sales window when every row has one, else the 7-day figures. */
export function rowFigures(items: any[]) {
  // FastMoss exports are 1-day windows. When every row shares one window, show that window's real
  // revenue/units with an honest label instead of a "7d" figure extrapolated x7.
  const win = commonWindowDays(items);
  return {
    win,
    winShort: win ? `${win}d` : "7d",
    revVal: (p: any): number | null => (win ? revenueFor(p, win) : Number(p.gmv_7d) || null),
    unitsVal: (p: any): number | null => (win ? unitsFor(p, win) : Number(p.units_sold_7d) || null),
  };
}

