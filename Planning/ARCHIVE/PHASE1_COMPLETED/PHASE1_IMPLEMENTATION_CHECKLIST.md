# Phase 1 Implementation Checklist

Practical, ordered steps to implement the traffic source and conversion attribution plan.

## 1. Types & Data Model

1. Update analytics types to support channels:
   - File: [`src/lib/shopify.ts`](src/lib/shopify.ts)
   - Add:
     - `ChannelKey`
     - `ChannelMetrics`
     - `channels: ChannelMetrics[]` to the returned analytics shape (or an extended interface).

2. Ensure all existing usages of `AnalyticsData` are compatible after extension.

## 2. Channel Classification Helper

Create a dedicated helper to keep logic clean and testable.

1. Add new file:
   - `src/lib/channel-attribution.ts`
2. Implement:
   - `parseUtmParams(url: string): { utm_source?: string; utm_medium?: string; utm_campaign?: string }`
   - `classifyChannelFromUrl(url: string, utmSourceHint?: string, utmMediumHint?: string): ChannelKey`
   - `classifyOrderChannel(order): ChannelKey` using:
     - `landing_site`
     - `referring_site`
     - `source_name`
     - UTM params if present

3. Mapping rules:
   - Instagram:
     - `utm_source` in [`instagram`, `ig`, `insta`]
     - or referrer/landing host contains `instagram.com` / `l.instagram.com`
   - Facebook:
     - `utm_source` in [`facebook`, `fb`]
     - or host contains `facebook.com`
   - TikTok:
     - host contains `tiktok.com`
   - Google Paid:
     - `utm_source` like `google`, `google_ads`
     - and `utm_medium` like `cpc`, `ppc`, `paid`
   - Google Organic:
     - search engine referrer (google/bing/etc) with no paid medium
   - Email:
     - `utm_medium=email` or `utm_source` contains `email`, `newsletter`
   - Direct:
     - no referrer
     - source_name = `web`
   - Other:
     - fallthrough to `other_social`, `other_referral`, or `unknown`

## 3. Extend /api/analytics Response

File: [`src/app/api/analytics/route.ts`](src/app/api/analytics/route.ts)

1. After fetching and parsing `orders`:
   - For each order:
     - Determine `channel = classifyOrderChannel(order)`
   - Maintain an aggregation map:
     - key: `ChannelKey`
     - values:
       - `orders`
       - `revenue`
       - `newCustomers`
       - `returningCustomers`
       - compute `averageOrderValue` at the end
       - compute `shareOfRevenue` at the end relative to totalRevenue

2. Append to response JSON:
   - `channels: ChannelMetrics[]`

3. Keep error handling unchanged.
4. No breaking changes to existing `sales`, `products`, `customers`, `dateRange`.

## 4. Store & Frontend Consumption

File: [`src/lib/store.ts`](src/lib/store.ts)

1. Update `AnalyticsData` usage to include `channels`.
2. No change needed to fetch logic:
   - It already POSTs to `/api/analytics` and stores the JSON.

File: [`src/components/dashboard/analytics-dashboard.tsx`](src/components/dashboard/analytics-dashboard.tsx)

1. Add new metrics cards:
   - Instagram Revenue
   - Instagram Orders
   - Top Channel by Revenue (optional)

Example logic:
- Find Instagram channel:
  - `const ig = analyticsData.channels.find(c => c.channel === 'instagram')`
- Render cards only if channel exists.

2. Add a simple channel table section:
   - Columns:
     - Channel
     - Orders
     - Revenue
     - Share of Revenue (%)
   - Limited to top N channels for clarity.

3. Keep UI simple and focused:
   - One glance answer:
     - “Instagram: X orders, Y revenue, Z% of total”

## 5. UTM Usage & Assumptions (For You)

To make this work accurately:

- Use links from Instagram like:
  - `https://your-store.myshopify.com/?utm_source=instagram&utm_medium=social&utm_campaign=bio_link`
- Keep `utm_source` consistent:
  - `instagram`, `instagram_stories`, `instagram_ads`
- This ensures orders are correctly attributed when customers complete checkout.

## 6. Testing Plan

1. Local test with demo / fake data:
   - Temporarily log out:
     - per-order `referring_site`, `landing_site`, UTM parsing, and channel classification.
2. Real store test:
   - Deploy
   - Click your own tagged Instagram link
   - Place a low-value test order
   - Confirm dashboard shows:
     - Instagram channel
     - Correct order and revenue attribution

If all passes, Phase 1 is considered implemented and you’ll have a clear view of whether Instagram is contributing to sales.