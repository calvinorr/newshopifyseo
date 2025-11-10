# Story 1: Data Model & Types Enhancement

## User Story
As a developer, I want to extend the existing analytics data model to support channel attribution so that I can track traffic sources and their conversion performance.

## Acceptance Criteria

### 1. Channel Types Definition
- [ ] Add `ChannelKey` union type with all supported channels
- [ ] Define `ChannelMetrics` interface with required metrics
- [ ] Extend `AnalyticsData` to include channel data

### 2. Backward Compatibility
- [ ] Ensure existing `AnalyticsData` usage remains functional
- [ ] No breaking changes to current API response structure
- [ ] Existing dashboard components continue to work

### 3. Type Safety
- [ ] All channel-related code is fully typed
- [ ] TypeScript compilation passes without errors
- [ ] IntelliSense provides proper autocomplete for new types

## Implementation Details

### File: `src/lib/shopify.ts`

Add the following type definitions:

```typescript
// Channel attribution types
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
  shareOfRevenue: number; // Percentage (0-100)
}

// Extend existing AnalyticsData interface
export interface ExtendedAnalyticsData extends AnalyticsData {
  channels: ChannelMetrics[];
}
```

### Testing Requirements

1. **Type Checking**: Verify TypeScript compilation
2. **Interface Validation**: Ensure all required properties are included
3. **Backward Compatibility**: Test existing code still works with base `AnalyticsData`

## Definition of Done

- [ ] New types are defined and exported
- [ ] TypeScript builds successfully
- [ ] Existing functionality remains unaffected
- [ ] Code is committed and ready for next story

## Dependencies
- None (this is the foundation story)

## Risk Assessment
- **Low Risk**: Only adding types, no runtime changes
- **Mitigation**: Extend rather than modify existing interfaces

## Estimated Effort
- **Size**: Small (1-2 hours)
- **Complexity**: Low