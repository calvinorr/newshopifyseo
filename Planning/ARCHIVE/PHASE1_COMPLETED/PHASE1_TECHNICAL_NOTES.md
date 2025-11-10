# Phase 1 Technical Notes

Concise technical reference for how we will implement traffic source and conversion attribution using only Shopify + this app.

## 1. Scope

We will:
- Attribute orders to marketing channels (including Instagram).
- Use existing Shopify order fields: `referring_site`, `landing_site`, `source_name`, query params, customer info.
- Add a `channels` section to the analytics API and dashboard.
- Not add GA4, pixels, DB, or background workers in this phase.

Goal for you:
- Quickly see if Instagram is driving meaningful orders and revenue.

---

## 2. Data Model Extensions

Location: [`src/lib/shopify.ts`](src/lib/shopify.ts)

Add:

```ts
export type ChannelKey =
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'google_paid'
  | 'google_organic'
  | 'email'
  | 'direct'
  | 'other_social'
  | 'other_referral'
  | 'unknown';

export interface ChannelMetrics {
  channel: ChannelKey;
  orders: number;
  revenue: number;
  averageOrderValue: number;
  newCustomers: number;
  returningCustomers: number;
  shareOfRevenue: number;
}
```

Extend `AnalyticsData`:

```ts
export interface AnalyticsData {
  sales: SalesMetrics;
  products: ProductMetrics[];
  customers: CustomerMetrics;
  dateRange: {
    start: string;
    end: string;
  };
  channels?: ChannelMetrics[]; // Optional to avoid breaking existing uses
}
```

Notes:
- `channels` is computed server-side in the `/api/analytics` route.
- Keeping it optional ensures compatibility while we roll in UI changes.

---

## 3. Channel Attribution Helper

New file: `src/lib/channel-attribution.ts`

Responsibilities:
- Parse UTM parameters from URLs.
- Inspect referrer/landing URLs and `source_name`.
- Return a single `ChannelKey` per order.

Core helpers:

```ts
export function parseUtmParams(url: string): {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
} { /* URLSearchParams logic */ }

export function classifyChannelFromContext(args: {
  landingSite?: string;
  referringSite?: string;
  sourceName?: string;
}): ChannelKey { /* see rules below */ }
```

Classification rules (priority order):

1. If `utm_source` present (from landing/ref query):
   - Normalize (lowercase, trim).
   - Map:
     - instagram / ig / insta → 'instagram'
     - facebook / fb → 'facebook'
     - tiktok → 'tiktok'
     - google / google_ads + medium cpc/ppc/paid → 'google_paid'
     - google (no paid medium) or search engine domains → 'google_organic'
     - email / newsletter → 'email'

2. Else, use `referring_site` host:
   - `instagram.com` / `l.instagram.com` → 'instagram'
   - `facebook.com` → 'facebook'
   - `tiktok.com` → 'tiktok'
   - search engines → 'google_organic'
   - social domains (twitter/x, pinterest, etc.) → 'other_social'

3. Else, fallback:
   - If no referrer and `source_name === 'web'` → 'direct'
   - Else if some referrer exists → 'other_referral'
   - Else → 'unknown'

Result: a deterministic, explainable channel per order.

---

## 4. Aggregation Logic in /api/analytics

Location: [`src/app/api/analytics/route.ts`](src/app/api/analytics/route.ts)

After:
- Orders fetched and `totalRevenue`, `totalOrders` computed.

Add:

1. For each order:
   - Extract:
     - `referring_site`
     - `landing_site`
     - `source_name`
     - `customer.id` (for new/returning decision, using existing new vs returning logic).
   - Call `classifyChannelFromContext`.
2. Maintain a map: `channelKey -> ChannelMetrics accumulator`.
3. After loop:
   - Compute:
     - `averageOrderValue = revenue / orders` (guard zero).
     - `shareOfRevenue = revenue / totalRevenue` (guard zero).
4. Add `channels` array to response.

This turns raw orders into a compact channel performance view, including Instagram.

---

## 5. Dashboard Usage

Location: [`src/components/dashboard/analytics-dashboard.tsx`](src/components/dashboard/analytics-dashboard.tsx)

Minimal changes:

- Read `analyticsData.channels` if present.
- Compute:
  - `const instagram = analyticsData.channels?.find(c => c.channel === 'instagram');`
- Show:
  - Instagram revenue
  - Instagram orders
  - Optional: simple channel table (top 5 channels by revenue).

Key UX outcome:
- One glance: is Instagram driving orders and how it compares to other sources.

---

## 6. How This Answers Your Core Question

With this Phase 1 implementation:

- If you use proper UTM links from Instagram:
  - Orders originating from those links are marked as `instagram`.
- If customers click directly from Instagram (without UTM) and Shopify passes referrer:
  - We still classify based on the `instagram.com` referrer.
- Dashboard will then show:
  - Total revenue and orders from Instagram.
  - Share of your total sales that Instagram is responsible for.

This is a lightweight but powerful way to validate whether your Instagram activity is working before we add heavier tooling in later phases.