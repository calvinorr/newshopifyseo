# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Shopify Analytics Dashboard - A Next.js application that provides comprehensive analytics for Shopify stores, with a focus on traffic source attribution and conversion tracking.

## Development Commands

```bash
# Development
npm run dev          # Start development server with Turbopack
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Run ESLint

# Testing Shopify integration locally
# 1. Start dev server
# 2. Visit http://localhost:3000
# 3. Use setup flow with your Shopify store domain and private app access token
```

## Architecture Overview

### Core Data Flow
```
Frontend Setup → Zustand Store → /api/analytics → Shopify REST API → Dashboard Components
```

The application follows a client-side state management pattern where:
1. User configures Shopify credentials via `ShopifySetup` component
2. Zustand store (`src/lib/store.ts`) manages analytics data and loading states
3. API route (`src/app/api/analytics/route.ts`) fetches data from multiple Shopify endpoints
4. Dashboard components consume state and render analytics

### Key Integration Points

**Shopify API Integration** (`src/lib/shopify.ts`):
- Uses REST API with read-only permissions: `read_orders`, `read_products`, `read_customers`, `read_analytics`
- Requires private app access tokens (format: `shpat_*`)
- Direct API calls without caching layer (enhancement opportunity)

**State Management** (`src/lib/store.ts`):
- Zustand store with `AnalyticsData` interface
- Manages: analytics data, loading states, errors, date ranges, Shopify config
- No persistence - state resets on page refresh

**Component Architecture**:
- `AnalyticsDashboard`: Main orchestrator component
- `MetricsCard`: Reusable KPI display components
- `SalesChart`: Recharts-based revenue/order visualization
- `ProductsTable`: Top products performance table
- Demo mode available via `DemoDashboard` with sample data

## Channel Attribution (Phase 1 Implementation)

The codebase is prepared for traffic source attribution tracking:

**Implementation Files**:
- `Planning/PHASE1_IMPLEMENTATION_CHECKLIST.md` - Complete implementation guide
- `src/lib/channel-attribution.ts` - Channel classification logic (ready to implement)

**Key Enhancement**: Extend `AnalyticsData` interface to include `channels: ChannelMetrics[]` for tracking Instagram, Facebook, TikTok, Google, Email, and Direct traffic sources.

## Configuration Details

**Tech Stack**:
- Next.js 15.3.4 with App Router and TypeScript
- Tailwind CSS 4.0 with shadcn/ui components
- Zustand for state management
- Recharts for data visualization

**Shopify Permissions Required**:
```
read_orders, read_products, read_customers, read_analytics
```

**Environment Setup**:
- No environment variables required for core functionality
- Shopify credentials managed through UI setup flow
- Access tokens stored in client state only (not persisted)

## Development Notes

**API Rate Limiting**: Direct Shopify API calls with 250-item limits per request. No current caching layer.

**Security Pattern**: Read-only permissions, HTTPS-only communication, client-side credential validation.

**Error Handling**: Comprehensive API error handling with user-friendly messages for auth failures, permissions, and rate limits.

**Deployment**: Vercel-optimized build configuration.

## Current Limitations

1. **No Caching**: Every request hits Shopify API directly
2. **No Historical Data**: No database persistence for trend analysis
3. **Manual Refresh**: No real-time updates or background sync
4. **Limited Testing**: Test coverage needs enhancement

Refer to `ENHANCEMENT_ROADMAP.md` for planned improvements including Redis caching, database integration, and AI-powered insights.