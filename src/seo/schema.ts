// JSON-LD builders. Each returns a plain object; SEOHead serialises them into
// <script type="application/ld+json"> tags.
import { SITE, SITE_NAME, ORG_ID, OG_IMAGE, canonicalUrl } from "./site";

export type JsonLd = Record<string, unknown>;
export type Faq = { q: string; a: string; /** Optional rendered answer with links; `a` stays the plain text for JSON-LD. */ node?: import("react").ReactNode; more?: { text: string; label: string; path: string } };
/** Full answer as plain text: the answer plus any "more" sentence, for structured data. */
export const faqText = (f: Faq) => (f.more ? `${f.a} ${f.more.text} ${f.more.label}.` : f.a);
export type Crumb = { name: string; path: string };

export const organizationLd = (): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORG_ID,
  name: SITE_NAME,
  url: `${SITE}/`,
  logo: `${SITE}/tikprofitpro_logo.svg`,
  email: "support@tikprofitpro.shop",
  sameAs: ["https://www.linkedin.com/company/tikprofitpro"],
  founder: {
    "@type": "Person",
    name: "Muhammad Arif Suriwala",
    sameAs: ["https://www.linkedin.com/in/sodewala"],
  },
});

export const websiteLd = (): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE}/#website`,
  url: `${SITE}/`,
  name: SITE_NAME,
  publisher: { "@id": ORG_ID },
});

export const productAppLd = (): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE}/#app`,
  name: SITE_NAME,
  description:
    "TikTok Shop product research tool for US sellers: trending products, supplier search on Alibaba and AliExpress, creator data and a profit calculator.",
  url: `${SITE}/`,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  publisher: { "@id": ORG_ID },
  offers: [
    { "@type": "Offer", name: "Free plan", price: "0", priceCurrency: "USD", url: canonicalUrl("/pricing") },
    { "@type": "Offer", name: "Pro plan (monthly)", price: "39", priceCurrency: "USD", url: canonicalUrl("/pricing") },
  ],
});

/** A free, no-login calculator page. */
export const calculatorAppLd = (name: string, description: string, path: string): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name,
  description,
  url: canonicalUrl(path),
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Calculator",
  operatingSystem: "Web",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@id": ORG_ID },
});

export const faqLd = (faqs: Faq[]): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: faqText(f) },
  })),
});

export const breadcrumbLd = (crumbs: Crumb[]): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.name,
    item: canonicalUrl(c.path),
  })),
});

export const articleLd = (a: {
  headline: string;
  description: string;
  path: string;
  datePublished?: string | null;
  dateModified?: string | null;
  image?: string | null;
  keywords?: string | null;
  section?: string | null;
  author?: string | null;
}): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: a.headline,
  description: a.description,
  mainEntityOfPage: canonicalUrl(a.path),
  url: canonicalUrl(a.path),
  image: a.image ? (a.image.startsWith("/") && !a.image.startsWith("//") ? `${SITE}${a.image}` : a.image) : OG_IMAGE,
  ...(a.datePublished ? { datePublished: a.datePublished } : {}),
  ...(a.dateModified || a.datePublished ? { dateModified: a.dateModified || a.datePublished } : {}),
  ...(a.keywords ? { keywords: a.keywords } : {}),
  ...(a.section ? { articleSection: a.section } : {}),
  author: a.author ? { "@type": "Person", name: a.author, url: `${SITE}/` } : { "@type": "Organization", name: "TikProfitPro Data Research Team", url: `${SITE}/` },
  publisher: { "@id": ORG_ID, "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: `${SITE}/tikprofitpro_logo.svg` } },
});

export const datasetLd = (d: {
  name: string;
  description: string;
  path: string;
  temporalCoverage: string;
  variableMeasured: string[];
  dateModified: string;
}): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "Dataset",
  name: d.name,
  description: d.description,
  url: canonicalUrl(d.path),
  temporalCoverage: d.temporalCoverage,
  variableMeasured: d.variableMeasured,
  dateModified: d.dateModified,
  isAccessibleForFree: true,
  creator: { "@type": "Organization", name: "TikProfitPro Data Research Team", url: `${SITE}/` },
  publisher: { "@id": ORG_ID },
  license: "https://creativecommons.org/licenses/by/4.0/",
});

/** JSON for an inline <script>: `<` is escaped so a value can never close the tag. */
export const serializeLd = (ld: JsonLd): string => JSON.stringify(ld).replace(/</g, "\\u003c");
