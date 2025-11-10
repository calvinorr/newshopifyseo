# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Shopify Analytics Dashboard - A Next.js application that provides comprehensive analytics for Shopify stores, with a focus on traffic source attribution and conversion tracking.

## Phase 2 Advanced Analytics Context

### Current Branch: `phase2-advanced-analytics`

**Phase 1 Status**: ✅ **COMPLETED** - Core Instagram attribution and basic analytics fully implemented
- Instagram traffic source classification implemented in `src/lib/channel-attribution.ts`
- Enhanced analytics API with channel metrics in `src/app/api/analytics/route.ts`
- Dashboard components updated to display channel attribution data
- All Phase 1 acceptance criteria met and validated

**Phase 2 Objectives**: Transform basic analytics into comprehensive business intelligence platform
- **Epic**: PHASE2_ADVANCED_ANALYTICS_EPIC.md - 12-16 week implementation
- **Business Impact Goals**: 15-25% revenue growth, 30% cost efficiency, 10+ hours/week saved
- **Technical Goals**: Enterprise-level insights with SMB accessibility

### Phase 2 Epic Structure Overview

**Planning Directory**: `/Planning/` contains all Phase 2 specifications
- **Epic File**: `PHASE2_ADVANCED_ANALYTICS_EPIC.md` - Master epic with complete technical architecture
- **Phase Stories**: 2A Foundation, 2B Intelligence, 2C Automation breakdown
- **Module Stories**: Traffic Intelligence, Conversion Funnels, Business Intelligence, SEO Discovery, Customer Journey

### Phase 2 Progress Tracking

#### Epic Status: `PHASE2_ADVANCED_ANALYTICS_EPIC.md`
- **Status**: Planning → Ready for Development
- **Priority**: High
- **Estimated Duration**: 12-16 weeks
- **Business ROI**: 15-25% revenue increase, 30% ad spend reduction

#### Phase Stories Status

**Phase 2A: Foundation (Weeks 1-5)** - `PHASE2A_FOUNDATION_STORY.md`
- **Status**: Ready for Development
- **Focus**: Enhanced data collection and analytics infrastructure
- **Key Deliverables**: Database schema, real-time pipeline, enhanced Shopify API integration
- **Critical Path**: Foundation for all advanced analytics features

**Phase 2B: Intelligence Layer (Weeks 6-10)** - `PHASE2B_INTELLIGENCE_LAYER_STORY.md`
- **Status**: Planned
- **Focus**: Advanced analytics and business intelligence
- **Key Deliverables**: Traffic quality scoring, conversion funnel analysis, automated alerts
- **Dependencies**: Phase 2A completion

**Phase 2C: Automation & Insights (Weeks 11-16)** - `PHASE2C_AUTOMATION_INSIGHTS_STORY.md`
- **Status**: Planned
- **Focus**: AI-driven insights and automated reporting
- **Key Deliverables**: Weekly CEO Report, predictive analytics, recommendation engine
- **Dependencies**: Phase 2A and 2B completion

#### Module Stories Status

**Module 1: Traffic Intelligence** - `STORY_MODULE1_TRAFFIC_INTELLIGENCE.md`
- **Status**: Specification Complete
- **Focus**: Deep traffic analysis with quality scoring and SEO performance
- **Key Features**: Traffic quality scoring, competitor benchmarking, content optimization

**Module 2: Conversion Funnels** - `STORY_MODULE2_CONVERSION_FUNNELS.md`
- **Status**: Specification Complete
- **Focus**: Multi-step conversion tracking and cart abandonment analysis
- **Key Features**: Funnel analysis, abandonment recovery, post-purchase behavior

**Module 3: Business Intelligence** - `STORY_MODULE3_BUSINESS_INTELLIGENCE.md`
- **Status**: Specification Complete
- **Focus**: Automated reporting and performance alerts
- **Key Features**: Weekly CEO Report, anomaly detection, opportunity scanning

**Module 4: SEO Discovery** - `STORY_MODULE4_SEO_DISCOVERY.md`
- **Status**: Specification Complete
- **Focus**: Keyword tracking and technical SEO monitoring
- **Key Features**: Ranking tracker, technical SEO audit, content gap analysis

**Module 5: Customer Journey** - `STORY_MODULE5_CUSTOMER_JOURNEY.md`
- **Status**: Specification Complete
- **Focus**: Multi-touch attribution and customer lifetime value
- **Key Features**: Attribution modeling, CLV prediction, segmentation analysis

### Current Development Focus
- **Immediate Priority**: Phase 2A Foundation implementation
- **Next Steps**: Enhanced database schema design and real-time data pipeline
- **Key Decision Points**: Database technology choice, caching strategy, API architecture

## Phase 2 Development Standards

### Advanced Analytics Architecture Patterns
- **Database Design**: PostgreSQL with optimized schemas for analytical queries (<2 second response time)
- **Real-time Processing**: Redis message queues with background job workers
- **Caching Strategy**: Multi-layer caching (Redis + CDN) for 100x performance improvement
- **Data Pipeline**: ETL processes with 99.9% reliability and <5 second real-time updates
- **API Architecture**: RESTful + GraphQL hybrid for optimal query flexibility

### Business Intelligence Best Practices
- **Data Validation**: Comprehensive validation with automated error detection and alerts
- **Historical Retention**: 2+ years of detailed analytics with efficient storage
- **Performance Monitoring**: Custom dashboards for system health and data quality
- **Scalability Planning**: Horizontal scaling architecture supporting 100x current data volume
- **Error Handling**: Circuit breakers and fallback mechanisms for 99.9% uptime

### Automated Reporting Requirements
- **CEO Report Generation**: Weekly automated business intelligence summaries
- **Alert System**: Real-time anomaly detection with configurable thresholds
- **Performance Metrics**: KPI tracking with trend analysis and forecasting
- **Opportunity Detection**: Automated scanning for revenue optimization opportunities
- **Data Export**: Flexible export capabilities for external tools and analysis

### Beginner-Friendly Explanation Standards
- **Business Context**: Every metric includes "why this matters" explanations
- **Actionable Insights**: Clear recommendations with implementation steps
- **Visual Design**: Intuitive dashboards with progressive disclosure of complexity
- **Help System**: Contextual tooltips and guided tutorials for advanced features
- **Plain English**: Technical jargon translated to business-friendly language

### Testing Requirements for Analytics Features
- **Unit Tests**: 90%+ coverage for all analytical algorithms and data processing
- **Integration Tests**: End-to-end data pipeline validation with realistic datasets
- **Performance Tests**: Load testing with 10M+ records and concurrent user scenarios
- **Accuracy Validation**: Data quality tests ensuring 99.5%+ accuracy standards
- **Manual Testing**: Business owner validation without Puppeteer automation

## Phase 2 Command References

### Working with Epic and Story Files
```bash
# View current epic status
cat Planning/PHASE2_ADVANCED_ANALYTICS_EPIC.md

# Review specific phase story
cat Planning/PHASE2A_FOUNDATION_STORY.md
cat Planning/PHASE2B_INTELLIGENCE_LAYER_STORY.md
cat Planning/PHASE2C_AUTOMATION_INSIGHTS_STORY.md

# Check module specifications
cat Planning/STORY_MODULE1_TRAFFIC_INTELLIGENCE.md
cat Planning/STORY_MODULE2_CONVERSION_FUNNELS.md
cat Planning/STORY_MODULE3_BUSINESS_INTELLIGENCE.md
cat Planning/STORY_MODULE4_SEO_DISCOVERY.md
cat Planning/STORY_MODULE5_CUSTOMER_JOURNEY.md
```

### Commands for Working on Specific Modules
```bash
# Module 1: Traffic Intelligence
# Focus: Deep traffic analysis with quality scoring
npm run dev  # Test traffic scoring algorithms
npm run test -- --testNamePattern="traffic|attribution"

# Module 2: Conversion Funnels
# Focus: Multi-step conversion tracking
npm run dev  # Test funnel analysis features
npm run test -- --testNamePattern="conversion|funnel"

# Module 3: Business Intelligence
# Focus: Automated reporting and alerts
npm run dev  # Test CEO report generation
npm run test -- --testNamePattern="report|alert"

# Module 4: SEO Discovery
# Focus: Keyword tracking and technical SEO
npm run dev  # Test SEO monitoring features
npm run test -- --testNamePattern="seo|keyword"

# Module 5: Customer Journey
# Focus: Attribution and lifetime value
npm run dev  # Test customer analytics
npm run test -- --testNamePattern="customer|journey|ltv"
```

### Progress Tracking and Status Updates
```bash
# Check current implementation status
git status  # View modified files
git log --oneline -10  # Recent development progress

# Update story status in planning files
# Edit Planning/PHASE2A_FOUNDATION_STORY.md to update completion status
# Edit Planning/PHASE2_ADVANCED_ANALYTICS_EPIC.md to track epic progress

# Review acceptance criteria completion
grep -n "AC-2A-" Planning/PHASE2A_FOUNDATION_STORY.md  # Phase 2A criteria
grep -n "AC-2B-" Planning/PHASE2B_INTELLIGENCE_LAYER_STORY.md  # Phase 2B criteria
```

### Development Workflow
```bash
# Phase 2 specific workflows
# 1. Review story acceptance criteria before starting
# 2. Implement with beginner-friendly explanations
# 3. Test with realistic business scenarios
# 4. Update progress tracking in planning files
# 5. Manual testing by business owner (no Puppeteer)
```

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

## Channel Attribution (Phase 1 - ✅ COMPLETED)

Traffic source attribution tracking is fully implemented and operational:

**Implemented Files**:
- `Planning/PHASE1_IMPLEMENTATION_CHECKLIST.md` - Complete implementation guide (reference)
- `src/lib/channel-attribution.ts` - Channel classification logic (fully implemented)
- `src/app/api/analytics/route.ts` - Enhanced analytics API with channel metrics
- `src/components/dashboard/analytics-dashboard.tsx` - Updated dashboard with channel display

**Completed Features**:
- ✅ Instagram traffic source classification and tracking
- ✅ Facebook, TikTok, Google (organic/paid), Email, and Direct traffic detection
- ✅ UTM parameter parsing and channel attribution logic
- ✅ `AnalyticsData` interface extended with `channels: ChannelMetrics[]`
- ✅ Dashboard components displaying channel attribution data
- ✅ Real-time channel attribution for incoming orders and traffic

**Phase 1 to Phase 2 Integration**:
Phase 1 provides the foundational channel attribution that Phase 2 will enhance with:
- Advanced traffic quality scoring (Module 1)
- Multi-touch attribution modeling (Module 5)
- Conversion funnel analysis by channel (Module 2)
- Automated channel performance reporting (Module 3)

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