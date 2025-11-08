# Phase 1: Traffic Source & Conversion Attribution Plan

Goal: Give you clear, simple visibility into:
- Where visitors are coming from (Instagram, Google, direct, etc.)
- Whether that traffic leads to sales
- Which campaigns/links are actually working

This phase uses only:
- Shopify order data (no complex infrastructure)
- UTM parameters
- Basic attribution rules
- Minimal code changes to your existing Next.js app

---

## 1. Data We Will Use

We will rely on fields available from Shopify orders API:

From each order (via `orders.json`):
- `source_name` (e.g. `web`, `pos`, `android`, `iphone`)
- `referring_site` (full URL if referral exists)
- `landing_site` / `landing_site_ref`
- `note_attributes` and `metafields` (for custom tracking if needed)
- `created_at`
- `total_price`
- `customer` details (for repeat vs new)
- `line_items` (for product-level attribution, future use)

We will extend your `/api/analytics` route to:
- Parse `referring_site`, `landing_site`, and UTM parameters
- Classify traffic into readable channels
- Aggregate revenue and orders per channel and per key sources (including Instagram)

---

## 2. Channel Classification Rules

We will introduce deterministic rules to turn raw referrer/URL data into clean channels.

Example channels:
- `instagram`
- `facebook`
- `tiktok`
- `google_paid`
- `google_organic`
- `email`
- `direct`
- `other_social`
- `other_referral`
- `unknown`

Core logic (simplified):

1. If URL contains `utm_source`:
   - Use normalized `utm_source` value as primary hint.
   - Map common values:
     - `instagram`, `ig`, `insta` → `instagram`
     - `facebook`, `fb` → `facebook`
     - `tiktok` → `tiktok`
     - `google`, `google_ads` → `google_paid` (if `utm_medium` contains `cpc`, `ppc`, `paid`)
     - `email`, `newsletter` → `email`

2. If no UTM data:
   - Check `referring_site` domain:
     - `instagram.com` → `instagram`
     - `l.instagram.com` → `instagram`
     - `facebook.com` → `facebook`
     - `t.co`, `twitter.com`, `x.com` → `other_social`
     - `tiktok.com` → `tiktok`
     - Known search engines (google, bing, yahoo, duckduckgo) → `google_organic` (or `search_organic`)

3. If still unknown:
   - If `referring_site` empty and `source_name == 'web'` → `direct`
   - Otherwise → `unknown` or `other_referral`

We will implement this classification in backend-only utilities so it stays secure and invisible to customers.

---

## 3. Metrics to Show in Phase 1

For each channel (especially Instagram), compute:

- `visits_estimated`:
  - Not exact (Shopify by default gives orders, not all sessions).
  - In Phase 1, we approximate based on orders and available referrer data.
  - True visit counts will be improved in later phases when we add GA4.

- `orders`
- `revenue`
- `average_order_value`
- `share_of_revenue` (% of total revenue)
- `new_vs_returning` mix (if possible per channel)
- Key focus:
  - Is Instagram creating orders and revenue?
  - How does Instagram compare to other channels?

Data shape (added to existing `AnalyticsData`):

```ts
type ChannelKey =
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

interface ChannelMetrics {
  channel: ChannelKey;
  orders: number;
  revenue: number;
  averageOrderValue: number;
  newCustomers: number;
  returningCustomers: number;
  shareOfRevenue: number;
}

interface ExtendedAnalyticsData extends AnalyticsData {
  channels: ChannelMetrics[];
}
```

(We will implement this extension carefully to avoid breaking existing UI.)

---

## 4. Instagram-Focused Insights (Phase 1 Scope)

Directly in your dashboard we will surface:

- "Instagram Revenue" card:
  - Total revenue attributed to Instagram traffic
- "Instagram Orders" card:
  - Number of orders from Instagram
- Instagram share of total:
  - `% of total revenue from Instagram`
- Simple summary text:
  - e.g. "Instagram is responsible for 14% of your revenue in this period."

This gives you a clear answer:
- Is the extra work on Instagram driving measurable sales?

---

## 5. Implementation Plan (Concrete Steps)

Backend:
1. Update `AnalyticsData` types to include `channels`.
2. Inside [`src/app/api/analytics/route.ts`](src/app/api/analytics/route.ts):
   - After fetching orders:
     - Extract `referring_site`, `landing_site`, and query params (UTM values).
     - Run classification function `classifyChannel(order)` (new helper).
     - Aggregate per channel into `ChannelMetrics`.
   - Return `channels` in the JSON response.

Frontend:
3. Update [`src/lib/store.ts`](src/lib/store.ts):
   - Type the store to accept extended `channels` data.
4. Update [`src/components/dashboard/analytics-dashboard.tsx`](src/components/dashboard/analytics-dashboard.tsx):
   - Add new metrics cards:
     - Instagram revenue
     - Instagram orders
     - Top 3 channels by revenue
   - Optionally add a simple table:
     - Channel | Orders | Revenue | Share of Revenue

Non-goals for Phase 1:
- No GA4 yet
- No pixels
- No databases
- No background jobs

---

## 6. Assumptions & Limitations

- True "visits" and accurate conversion rate per channel require session-level tracking (Phase 2).
- Phase 1 focuses on order-level attribution using:
  - UTM parameters already in your links
  - Referrer data Shopify sends
- Data will be "good enough to decide whether Instagram is working":
  - If there are Instagram-attributed orders and revenue
  - How they compare to other sources

---

## 7. What You Need To Do

To get maximum value from Phase 1:

1. Always use UTM-tagged links from Instagram to your store.
   - Example:
     - `https://your-store.myshopify.com/?utm_source=instagram&utm_medium=social&utm_campaign=profile_bio`
2. Use consistent `utm_source` values:
   - `instagram`
   - `instagram_stories`
   - `instagram_ads`
3. Once we implement this code:
   - Choose a date range in the dashboard.
   - Look at:
     - Instagram revenue
     - Instagram orders
     - Channel comparison table

This will tell you, in plain numbers, if Instagram is driving sales.
