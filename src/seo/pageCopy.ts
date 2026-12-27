import type { Faq } from "./schema";

/** Written copy and FAQs for pages that were thin (pricing, suppliers, demo, tutorials).
 *  The same FAQ text feeds the visible <details> list and the FAQPage JSON-LD in routes.ts. */
export type CopySection = { h: string; p: string[]; list?: string[] };
export type PageCopy = { sections: CopySection[]; faqs: Faq[] };

export const PRICING_COPY: PageCopy = {
  sections: [
    {
      h: "Which TikProfitPro plan is right for you?",
      p: [
        "Start on the Free plan if you are testing TikTok Shop or want to see how the product research works. You get the top 10 trending products with virality scores, 5 sourcing credits a month and the full profit calculator, with no card needed.",
        "Pro at $39 a month is built for sellers who list new products every week. It unlocks the full list of trending products, product search and 50 sourcing credits a month, so you can check suppliers and margins for every product you are thinking about.",
        "Ultimate at $99 a month suits teams and agencies that source in volume. It includes everything in Pro, 120 sourcing credits a month, priority support and early access to new features.",
      ],
    },
    {
      h: "What you get on every plan",
      p: ["Every plan, including Free, gives you the tools to judge a product before you spend money on stock:"],
      list: [
        "Virality scores that show how fast a product is taking off on TikTok Shop.",
        "Supplier search across Alibaba and AliExpress (Amazon is in beta).",
        "A profit calculator that uses TikTok's 6% referral fee for most US categories, with payment processing already included.",
        "A dashboard overview of the products you are tracking.",
      ],
    },
    {
      h: "How sourcing credits work",
      p: [
        "One sourcing credit runs one supplier search for a product. TikProfitPro returns the closest Alibaba or AliExpress listings and estimates your margin after the referral fee and creator commission. Credits reset each month. Always check the listing, order a sample and confirm specs with the supplier before buying in bulk.",
      ],
    },
  ],
  faqs: [
    {
      q: "How much does TikProfitPro cost?",
      a: "TikProfitPro is free to start. Pro costs $39 a month and Ultimate costs $99 a month. There are no contracts and you can cancel anytime.",
    },
    {
      q: "Is there a free plan?",
      a: "Yes. The Free plan is free forever and includes the top 10 trending products, virality scores, 5 sourcing credits a month, supplier search and the profit calculator.",
    },
    {
      q: "Can I cancel or get a refund?",
      a: "You can cancel anytime from your account. Paid plans come with a 7-day money back guarantee.",
    },
    {
      q: "What is the difference between Pro and Ultimate?",
      a: "Both unlock the full list of trending products and product search. Pro includes 50 sourcing credits a month. Ultimate includes 120, plus priority support and early access to new features.",
    },
    {
      q: "Do unused sourcing credits roll over?",
      a: "No. Sourcing credits reset at the start of each billing month, so plan your supplier searches around the products you are most likely to list.",
    },
  ],
};

export const SUPPLIERS_COPY: PageCopy = {
  sections: [
    {
      h: "How to choose a supplier for TikTok Shop",
      p: [
        "The right supplier depends on how you sell. If you want your own brand and better margins, a factory on Alibaba that offers white-label or OEM work is usually the cheapest per unit, but you pay for stock up front and wait for production and freight. If you want to test a product with no inventory, dropshipping platforms such as CJ Dropshipping, Zendrop or Spocket ship each order for you, at a higher unit cost.",
        "TikTok Shop is strict about shipping times and order defects, so delivery speed matters as much as price. A slow supplier can cost you more in late shipments and refunds than you save on the product.",
      ],
    },
    {
      h: "A quick vetting checklist",
      p: ["Before you place a bulk order, check each supplier against this list:"],
      list: [
        "Order a sample and test it the way a buyer would. Check size, materials and packaging.",
        "Read reviews and look at how long the store has been trading.",
        "Confirm the minimum order quantity (MOQ), unit price at your volume and lead time in writing.",
        "Ask for the real shipping time to the US and who handles returns and damaged items.",
        "Make sure the product is allowed on TikTok Shop and that any claims, certificates or brand names are genuine.",
      ],
    },
    {
      h: "Check the margin before you commit",
      p: [
        "A cheap unit price does not always mean profit. Add product cost, shipping, TikTok's referral fee (6% for most US categories, with payment processing included), creator commission and ad spend, then compare the total with your selling price. TikProfitPro's profit calculator does this for you, and Pro members can run a supplier search straight from any trending product to see matching Alibaba and AliExpress listings with an estimated margin.",
      ],
    },
  ],
  faqs: [
    {
      q: "Where do most TikTok Shop sellers get their products?",
      a: "Most sellers source from Alibaba for private-label stock, or from AliExpress and dropshipping platforms such as CJ Dropshipping, Zendrop and Spocket when they want to test products without holding inventory.",
    },
    {
      q: "Is Alibaba or AliExpress better for TikTok Shop?",
      a: "Alibaba is better for bulk orders and your own branding, with lower unit prices but minimum orders. AliExpress has no minimum order and suits testing, but unit costs are higher and shipping is slower.",
    },
    {
      q: "Are the suppliers on this page vetted?",
      a: "No. These are sourcing marketplaces, not individual vetted suppliers. Always check reviews, order a sample and confirm specs and shipping times before you buy in bulk.",
    },
    {
      q: "Can I dropship on TikTok Shop?",
      a: "Yes, but you must still meet TikTok Shop's shipping time and order quality rules. Pick a dropshipping supplier with fast, tracked US delivery and test their service with a few orders first.",
    },
  ],
};

export const DEMO_COPY: PageCopy = {
  sections: [
    {
      h: "What the demo shows",
      p: ["In about two minutes the video walks through the full research flow a TikTok Shop seller follows before listing a product:"],
      list: [
        "Open the trending products list and sort by virality score to spot products that are taking off.",
        "Open a product to see its price, sales signals and why it is trending.",
        "Run a supplier search to find similar listings on Alibaba and AliExpress.",
        "Check the profit calculator to see your margin after TikTok's referral fee, creator commission and shipping.",
      ],
    },
    {
      h: "Try it yourself for free",
      p: [
        "The Free plan gives you the top 10 trending products, virality scores, 5 sourcing credits a month and the profit calculator, so you can follow the same steps as the demo on your own products. Upgrade to Pro when you want the full product list and more sourcing credits.",
      ],
    },
  ],
  faqs: [
    {
      q: "How long is the TikProfitPro demo?",
      a: "About two minutes. It covers finding a trending product, matching suppliers and checking your profit margin.",
    },
    {
      q: "Do I need an account to follow along?",
      a: "No account is needed to watch. To try the steps yourself, create a free account. It includes the top 10 trending products and 5 sourcing credits a month.",
    },
  ],
};

export const TUTORIALS_COPY: PageCopy = {
  sections: [
    {
      h: "A simple product research routine",
      p: ["The tutorials follow the same four-step routine most successful TikTok Shop sellers use:"],
      list: [
        "Find: scan the trending products list and shortlist items with a rising virality score.",
        "Check demand: look at how fast sales and views are growing, not just the total. Early growth beats a product that has already peaked.",
        "Source: run a supplier search to compare Alibaba and AliExpress listings, then order a sample before you commit.",
        "Do the math: use the profit calculator with your real product cost, shipping, the 6% referral fee and creator commission to confirm the margin.",
      ],
    },
    {
      h: "Tips for reading virality scores",
      p: [
        "A high virality score means a product is getting fast attention on TikTok right now. Pair it with a healthy margin and a supplier who ships quickly. A product that is viral but thin on margin, or slow to ship, is usually not worth listing.",
        "Check back regularly. Trends on TikTok Shop move quickly, so the best time to list is often while a product is still rising.",
      ],
    },
  ],
  faqs: [
    {
      q: "Are the TikProfitPro tutorials free?",
      a: "Yes. All tutorials are free to watch, with or without an account.",
    },
    {
      q: "What should I watch first?",
      a: "Start with How to Use TikProfitPro. It shows the full flow from finding a trending product to checking suppliers and profit in under two minutes.",
    },
  ],
};
