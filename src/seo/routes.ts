// Metadata for every public route with a fixed URL. Titles are 50-60 characters with the primary
// keyword first and "| TikProfitPro" last; descriptions are 145-155 characters. Both are checked
// (length and uniqueness) by src/test/seoMeta.test.ts. Dynamic pages (category calculators, blog
// posts) build their metadata in their own modules and are checked by the same test.
import { breadcrumbLd, faqLd, organizationLd, productAppLd, websiteLd, type JsonLd } from "./schema";
import { HOME_FAQS } from "./homeFaqs";
import { DEMO_COPY, PRICING_COPY, SUPPLIERS_COPY, TUTORIALS_COPY } from "./pageCopy";

export type ChangeFreq = "daily" | "weekly" | "monthly" | "yearly";

export type RouteSeo = {
  title: string;
  description: string;
  priority: number;
  changefreq: ChangeFreq;
  /** Keep out of search indexes (and out of the sitemap). */
  noindex?: boolean;
  /** Canonical points at another URL (e.g. the in-app copy of a public tool). Not in the sitemap. */
  canonicalPath?: string;
  jsonLd?: () => JsonLd[];
  /** The page renders its own SEOHead (with page-specific JSON-LD) from this entry; RouteSEO skips it. */
  selfHead?: boolean;
  /** Prerender this route at build time (default true). */
  prerender?: boolean;
};

const crumbs = (name: string, path: string) => breadcrumbLd([{ name: "Home", path: "/" }, { name, path }]);

export const STATIC_ROUTES: Record<string, RouteSeo> = {
  "/": {
    title: "E-commerce Product Research Tools & TikTok Shop Product Finder | TikProfitPro",
    description:
      "An e-commerce product research tool built for TikTok Shop sellers: find trending products before they peak, check margin after the 6% fee and match Alibaba suppliers. Free plan; Pro $39/mo.",
    priority: 1.0,
    changefreq: "daily",
    jsonLd: () => [organizationLd(), websiteLd(), productAppLd(), faqLd(HOME_FAQS)],
  },
  "/pricing": {
    title: "TikProfitPro Pricing: Free Plan and Pro at $39 a Month",
    description:
      "TikProfitPro plans: start free with the top 10 trending TikTok Shop products, or go Pro at $39/mo for the full list, product search and sourcing credits.",
    priority: 0.9,
    changefreq: "monthly",
    jsonLd: () => [productAppLd(), crumbs("Pricing", "/pricing"), faqLd(PRICING_COPY.faqs)],
  },
  "/demo": {
    title: "TikProfitPro Demo: Trending Product to Supplier in 2 Min",
    description:
      "Watch a 2-minute TikProfitPro demo: spot a trending TikTok Shop product, check its margin after fees and find Alibaba suppliers for it before you list it.",
    priority: 0.6,
    changefreq: "monthly",
    jsonLd: () => [crumbs("Demo", "/demo"), faqLd(DEMO_COPY.faqs)],
  },
  "/tutorials": {
    title: "TikTok Shop Product Research Tutorials | TikProfitPro",
    description:
      "Short video tutorials: find trending TikTok Shop products, read virality scores, compare supplier costs and check real margin before you list a product.",
    priority: 0.6,
    changefreq: "monthly",
    jsonLd: () => [crumbs("Tutorials", "/tutorials"), faqLd(TUTORIALS_COPY.faqs)],
  },
  "/suppliers": {
    title: "TikTok Shop Suppliers: Where to Source Products (2026)",
    description:
      "Where US TikTok Shop sellers source products: Alibaba, AliExpress and other marketplaces compared by category, shipping and minimum order, plus vetting.",
    priority: 0.6,
    changefreq: "monthly",
    jsonLd: () => [crumbs("Where to source", "/suppliers"), faqLd(SUPPLIERS_COPY.faqs)],
  },
  "/calculator": {
    title: "In-App TikTok Shop Margin Calculator | TikProfitPro",
    description:
      "Work out profit per order inside your TikProfitPro dashboard: selling price, product cost, shipping, TikTok referral fee, creator commission and ad spend.",
    priority: 0.5,
    changefreq: "monthly",
    canonicalPath: "/tools/tiktok-shop-profit-calculator",
  },
  "/tools": {
    title: "Free TikTok Shop Tools: Calculators for Sellers and Creators",
    description:
      "Free TikTok Shop tools, no sign-up: profit and break-even ROAS after the 6% fee, affiliate earnings, creator pay and engagement rate, with sources.",
    priority: 0.8,
    changefreq: "monthly",
    jsonLd: () => [breadcrumbLd([{ name: "Home", path: "/" }, { name: "Free tools", path: "/tools" }])],
  },
  "/tools/tiktok-shop-profit-calculator": {
    title: "TikTok Shop Profit Calculator (Free, 2026 US Fees)",
    description:
      "Free TikTok Shop profit calculator: enter price, cost, shipping and creator commission to see profit, margin and break-even after the 6% US referral fee.",
    priority: 0.9,
    changefreq: "monthly",
    selfHead: true,
  },
  "/tools/tiktok-affiliate-commission-calculator": {
    title: "TikTok Affiliate Commission Calculator for Creators",
    description:
      "Estimate TikTok Shop affiliate earnings from price, commission rate, views and conversion rate, with median commission rates by category. Free, no login.",
    priority: 0.8,
    changefreq: "monthly",
    selfHead: true,
  },
  "/tools/tiktok-money-calculator": {
    title: "TikTok Money Calculator: Creator Rewards & Brand Deals",
    description:
      "Estimate TikTok Creator Rewards pay and sponsored post rates from your views and niche, with earnings at 10K to 1M views and every estimate range cited.",
    priority: 0.8,
    changefreq: "monthly",
    selfHead: true,
  },
  "/tools/tiktok-engagement-rate-calculator": {
    title: "TikTok Engagement Rate Calculator with Tier Benchmarks",
    description:
      "Calculate TikTok engagement rate from followers, likes, comments and shares, then compare it with the median for your follower tier. Free and no sign-up.",
    priority: 0.8,
    changefreq: "monthly",
    selfHead: true,
  },
  "/blog": {
    title: "TikTok Shop Seller Guides: Fees, Sourcing & Creators",
    description:
      "Guides for US TikTok Shop sellers by the TikProfitPro Data Research Team: fees, sourcing, creators and pricing, each linked to a free calculator to use.",
    priority: 0.8,
    changefreq: "daily",
    jsonLd: () => [crumbs("Blog", "/blog")],
  },
  "/trending": {
    title: "Trending TikTok Shop Products This Week: US Best Sellers",
    description:
      "The best-selling TikTok Shop US products this week, ranked by units sold in the last 7 days, with price, sales pace and the most you can pay for a margin.",
    priority: 0.9,
    changefreq: "weekly",
    selfHead: true,
  },
  "/reports/tiktok-shop-profit-benchmarks": {
    title: "TikTok Shop Profit & Commission Benchmarks 2026 Report",
    description:
      "TikTok Shop US benchmarks from 539 top-selling products: median price, affiliate commission and video vs LIVE revenue by category, with method and sources.",
    priority: 0.8,
    changefreq: "monthly",
    selfHead: true,
  },
  "/embed/profit-calculator": {
    title: "Embeddable TikTok Shop Profit Calculator | TikProfitPro",
    description:
      "A free TikTok Shop profit calculator for blogs and newsletters: paste one iframe to show profit, margin and break-even ROAS after the 6% referral fee.",
    priority: 0.1,
    changefreq: "yearly",
    noindex: true,
  },
  "/products": {
    title: "Trending TikTok Shop Products: Top 10 Free List (US)",
    description:
      "Browse trending TikTok Shop US products with sales momentum, virality scores and supplier links. Free accounts see the top 10; Pro unlocks the full list.",
    priority: 0.5,
    changefreq: "daily",
    noindex: true,
    prerender: false,
  },
  "/signup": {
    title: "Sign Up Free for TikTok Shop Product Research | TikProfitPro",
    description:
      "Create a free TikProfitPro account with email or Google: see the top 10 trending TikTok Shop products, supplier links and the free profit calculator today.",
    priority: 0.3,
    changefreq: "yearly",
    noindex: true,
  },
  "/login": {
    title: "Log In to Your TikTok Shop Research Account | TikProfitPro",
    description:
      "Log in to TikProfitPro to open your saved TikTok Shop research, trending products, supplier lookups, sourcing credits and your profit calculator results.",
    priority: 0.3,
    changefreq: "yearly",
    noindex: true,
  },
  "/terms": {
    title: "Terms of Service for the TikProfitPro Website | TikProfitPro",
    description:
      "Read the TikProfitPro terms of service: account rules, acceptable use, subscription billing, data accuracy disclaimers and limits of liability for users.",
    priority: 0.2,
    changefreq: "yearly",
    noindex: true,
  },
  "/refund": {
    title: "Refund Policy for Pro Plan Subscriptions | TikProfitPro",
    description:
      "Read the TikProfitPro refund policy for Pro subscriptions: eligibility windows, how to request a refund and how a cancellation affects your next billing.",
    priority: 0.2,
    changefreq: "yearly",
    noindex: true,
  },
};

/** Static routes that belong in the sitemap. */
export const sitemapStaticRoutes = () =>
  Object.entries(STATIC_ROUTES).filter(([, m]) => !m.noindex && !m.canonicalPath);
