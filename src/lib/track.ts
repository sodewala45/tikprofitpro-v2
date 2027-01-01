// src/lib/track.ts  (replaces the existing file)
// New: every event carries the visitor's first-touch source (props.src / props.med), so the
// dashboard can show signups and payments per source (google.com, reddit.com, direct, utm_source...).
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { api } from "@/lib/api";

const KEY = "tpp_anon_id";
const FIRST_TOUCH_KEY = "tpp_first_touch";
let currentEmail: string | null = null;

function anonId(): string {
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

const SEARCH_ENGINES = /(^|\.)(google|bing|duckduckgo|yahoo|ecosia|brave)\./;

// Social apps often open links in an in-app browser that hides the referrer. They still append a
// click id to the link, which tells us where the visit came from.
const CLICK_IDS: [string, string, string][] = [
  ["fbclid", "facebook", "social"],   // Meta uses fbclid for both Facebook and Instagram
  ["igshid", "instagram", "social"],
  ["ttclid", "tiktok", "social"],
  ["li_fat_id", "linkedin", "social"],
  ["twclid", "x", "social"],
  ["gclid", "google", "cpc"],
  ["msclkid", "bing", "cpc"],
];

function firstTouch(): { src: string; med: string } {
  try {
    const saved = localStorage.getItem(FIRST_TOUCH_KEY);
    if (saved) return JSON.parse(saved);
    const q = new URLSearchParams(window.location.search);
    let host = "";
    try {
      // Android apps send the app id as the referrer, e.g. android-app://com.instagram.android
      host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "";
    } catch { /* bad referrer */ }
    if (host === window.location.hostname.replace(/^www\./, "")) host = "";
    const click = CLICK_IDS.find(([param]) => q.has(param));
    const src = (q.get("utm_source") || host || (click ? click[1] : "") || "direct").toLowerCase().slice(0, 60);
    const med = (q.get("utm_medium")
      || (host ? (SEARCH_ENGINES.test(host) ? "organic" : "referral") : click ? click[2] : "none")).toLowerCase().slice(0, 30);
    const ft = { src, med };
    localStorage.setItem(FIRST_TOUCH_KEY, JSON.stringify(ft));
    return ft;
  } catch {
    return { src: "direct", med: "none" };
  }
}

export function setTrackUser(email: string | null) {
  currentEmail = email ? email.toLowerCase() : null;
}

// GA4 recommended event names, so the SEO app can count signups per landing page (key events).
const GA4_EVENTS: Record<string, string> = { signup: "sign_up", login: "login", upgrade_click: "begin_checkout" };

function sendToGa4(event: string, props: Record<string, unknown>) {
  const name = GA4_EVENTS[event];
  const g = (window as any).gtag;
  if (!name || typeof g !== "function") return;
  try {
    const params: Record<string, unknown> = {};
    if (typeof props.method === "string") params.method = props.method;
    if (typeof props.plan === "string") params.plan = props.plan;
    if (typeof props.from === "string") params.from = props.from;
    g("event", name, params);
  } catch { /* analytics must never break the app */ }
}

export function track(event: string, props: Record<string, unknown> = {}) {
  sendToGa4(event, props);
  const ft = firstTouch();
  (api as any)
    .track({ anon_id: anonId(), event, user_email: currentEmail, path: window.location.pathname, props: { ...props, src: ft.src, med: ft.med } })
    .catch(() => {});
}

export function usePageTracking() {
  const { pathname } = useLocation();
  useEffect(() => {
    track("page_view");
  }, [pathname]);
}
