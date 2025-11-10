# Shopify Analytics Foundation Skill

## Description
Expert guidance for building high-performance Shopify analytics infrastructure with PostgreSQL optimization, Redis caching, and real-time data processing. Specialized for Phase 2A analytics foundation work targeting <2 second query response times and 99.9% reliability.

## When to Use
- Designing analytics database schemas for Shopify data
- Implementing Redis caching strategies for analytics workloads
- Optimizing analytics queries and performance
- Building real-time data pipelines
- Setting up monitoring and health checks for analytics systems
- Working on Phase 2A foundation tasks

## Expertise Areas

### Database Optimization
- PostgreSQL schema design for time-series analytics data
- Index strategies for sub-2-second query response times
- Partitioning strategies for historical data retention
- Query optimization patterns for analytics workloads

### Caching Architecture
- Multi-layer Redis caching (L1/L2/L3 strategies)
- Cache invalidation patterns for real-time data
- Cache warming and performance optimization
- Key naming conventions and TTL strategies

### Performance Targets for This Project
- Query response time: <2 seconds
- Cache hit rate: >80%
- System uptime: 99.9%
- Real-time update latency: <5 seconds

## Project-Specific Context

### Current Implementation Status
- Phase 1 ✅ COMPLETED: Instagram attribution and basic analytics
- Phase 2A 🚧 IN PROGRESS: Enhanced data collection and analytics infrastructure
- Phase 2B 📋 PLANNED: Intelligence layer with advanced analytics
- Phase 2C 📋 PLANNED: Automation and insights

### Existing Architecture
- Next.js 15 with TypeScript
- Zustand state management
- Current direct Shopify API calls (no caching layer yet)
- PostgreSQL database with Prisma migrations
- Redis integration partially implemented

## Quick Reference Patterns

### Database Schema Patterns
```sql
-- Optimized analytics table with proper indexing
CREATE TABLE analytics_orders (
    id BIGSERIAL PRIMARY KEY,
    shopify_order_id BIGINT NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    date_key INTEGER NOT NULL, -- YYYYMMDD for fast filtering
    total_price_cents BIGINT NOT NULL,
    traffic_source VARCHAR(50),
    -- Phase 1 attribution fields already implemented
    utm_source VARCHAR(100),
    utm_medium VARCHAR(100),
    utm_campaign VARCHAR(200)
);

-- Performance index for dashboard queries
CREATE INDEX CONCURRENTLY idx_analytics_orders_dashboard 
ON analytics_orders (date_key DESC, traffic_source, total_price_cents);
```

### Redis Caching Patterns
```javascript
// Cache key conventions for this project
const cacheKeys = {
  dashboard: (dateRange, userId) => `dash:${dateRange}:${userId}`,
  channel: (channel, period) => `ch:${channel}:${period}`,
  metrics: (type, date) => `metrics:${type}:${date}`
};

// Multi-layer caching strategy
class AnalyticsCache {
  async getDashboardMetrics(dateRange) {
    // L1: Memory cache (fastest)
    let data = this.memoryCache.get(key);
    if (data) return data;
    
    // L2: Redis cache (fast)
    data = await this.redis.get(key);
    if (data) return JSON.parse(data);
    
    // L3: Database (slowest)
    data = await this.database.query(sql);
    await this.redis.setex(key, 300, JSON.stringify(data));
    return data;
  }
}
```

### Integration with Current Codebase
```typescript
// Enhance existing store.ts with caching
import { analyticsCache } from '@/lib/redis';

export const useAnalyticsStore = create<AnalyticsStore>((set, get) => ({
  // ... existing code ...
  
  fetchAnalytics: async (config: ShopifyConfig, dateRange?: string) => {
    const cacheKey = `analytics:${config.domain}:${dateRange || '30d'}`;
    
    // Try cache first
    let data = await analyticsCache.get(cacheKey);
    if (data) {
      set({ data, loading: false });
      return;
    }
    
    // Fallback to API
    set({ loading: true });
    // ... existing API logic ...
    
    // Cache the result
    await analyticsCache.set(cacheKey, data, 300); // 5 min TTL
  }
}));
```

## Business Impact for This Project
- 15-25% revenue growth through better insights
- 30% ad spend reduction via traffic quality analysis
- 10+ hours/week saved through automation
- Sub-2-second dashboard response times

## Next Phase 2A Tasks
- Implement PostgreSQL analytics schema with proper indexes
- Add Redis caching layer to existing API routes
- Create real-time data pipeline for session tracking
- Set up performance monitoring and health checks
- Optimize existing channel attribution logic for scale

Use this skill when working on Phase 2A analytics infrastructure, database optimization, or performance tuning for this Shopify analytics project.