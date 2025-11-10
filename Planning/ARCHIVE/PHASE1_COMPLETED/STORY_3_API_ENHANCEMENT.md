# Story 3: API Enhancement for Channel Attribution

## User Story
As a developer, I want to extend the `/api/analytics` endpoint to process Shopify order data for channel attribution, so that the dashboard can display traffic source metrics without breaking existing functionality.

## Acceptance Criteria

### 1. Order Data Processing
- [ ] Extract attribution data from each Shopify order
- [ ] Apply channel classification to all orders in date range
- [ ] Maintain existing order processing for sales/revenue metrics

### 2. Channel Metrics Aggregation
- [ ] Calculate orders per channel
- [ ] Calculate revenue per channel  
- [ ] Calculate average order value per channel
- [ ] Determine new vs returning customers per channel
- [ ] Calculate share of revenue percentage per channel

### 3. API Response Enhancement
- [ ] Add `channels` array to existing response structure
- [ ] Maintain backward compatibility with current response
- [ ] Preserve existing error handling and validation

### 4. Performance Considerations
- [ ] Process attribution efficiently within existing API limits
- [ ] Handle large order datasets gracefully
- [ ] Maintain current API response times

## Implementation Details

### File: `src/app/api/analytics/route.ts`

Enhance the existing POST handler:

```typescript
import { classifyOrderChannel } from '@/lib/channel-attribution';
import { ChannelMetrics, ChannelKey, ExtendedAnalyticsData } from '@/lib/shopify';

export async function POST(request: Request) {
  try {
    // ... existing code for config validation and date range ...

    // Fetch orders (existing logic)
    const orders = await fetchShopifyOrders(/* ... */);

    // NEW: Channel attribution processing
    const channelAggregation = new Map<ChannelKey, {
      orders: number;
      revenue: number;
      newCustomers: Set<string>;
      returningCustomers: Set<string>;
    }>();

    // Process each order for channel attribution
    for (const order of orders) {
      const channel = classifyOrderChannel({
        referring_site: order.referring_site,
        landing_site: order.landing_site,
        source_name: order.source_name,
      });

      // Aggregate metrics by channel
      const current = channelAggregation.get(channel) || {
        orders: 0,
        revenue: 0,
        newCustomers: new Set(),
        returningCustomers: new Set(),
      };

      current.orders += 1;
      current.revenue += parseFloat(order.total_price);

      // Track customer type
      const customerId = order.customer?.id;
      if (customerId) {
        const isNewCustomer = /* logic to determine if customer is new */;
        if (isNewCustomer) {
          current.newCustomers.add(customerId);
        } else {
          current.returningCustomers.add(customerId);
        }
      }

      channelAggregation.set(channel, current);
    }

    // Calculate final channel metrics
    const totalRevenue = Array.from(channelAggregation.values())
      .reduce((sum, data) => sum + data.revenue, 0);

    const channels: ChannelMetrics[] = Array.from(channelAggregation.entries())
      .map(([channel, data]) => ({
        channel,
        orders: data.orders,
        revenue: data.revenue,
        averageOrderValue: data.revenue / data.orders,
        newCustomers: data.newCustomers.size,
        returningCustomers: data.returningCustomers.size,
        shareOfRevenue: totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue); // Sort by revenue descending

    // ... existing analytics calculations (sales, products, customers) ...

    // Enhanced response
    const response: ExtendedAnalyticsData = {
      // ... existing fields (sales, products, customers, dateRange) ...
      channels,
    };

    return NextResponse.json(response);

  } catch (error) {
    // ... existing error handling ...
  }
}
```

### Customer Type Detection Logic

```typescript
function determineCustomerType(order: any, allOrders: any[]): 'new' | 'returning' {
  if (!order.customer?.id) return 'new'; // Guest checkout = new

  const customerId = order.customer.id;
  const orderDate = new Date(order.created_at);
  
  // Check if customer has previous orders before this one
  const hasEarlierOrders = allOrders.some(o => 
    o.customer?.id === customerId && 
    new Date(o.created_at) < orderDate
  );

  return hasEarlierOrders ? 'returning' : 'new';
}
```

### Error Handling Enhancement

```typescript
// Add channel-specific error handling
try {
  const channel = classifyOrderChannel(order);
  // ... process channel data ...
} catch (channelError) {
  console.warn('Channel classification failed for order:', order.id, channelError);
  // Fallback to 'unknown' channel
  const channel = 'unknown';
}
```

## Testing Requirements

### 1. Unit Tests
- [ ] Test channel aggregation logic with mock order data
- [ ] Test customer type detection with various scenarios
- [ ] Test share of revenue calculations
- [ ] Test error handling for malformed order data

### 2. Integration Tests  
- [ ] Test full API endpoint with real Shopify data
- [ ] Verify backward compatibility with existing response structure
- [ ] Test performance with large order datasets
- [ ] Validate response schema matches `ExtendedAnalyticsData`

### 3. Test Scenarios
```typescript
// Test data examples
const testOrders = [
  {
    id: '1',
    total_price: '100.00',
    referring_site: 'https://example.com?utm_source=instagram',
    customer: { id: 'cust_1' },
    created_at: '2024-01-15T10:00:00Z',
  },
  {
    id: '2', 
    total_price: '50.00',
    referring_site: 'https://l.instagram.com/',
    customer: { id: 'cust_2' },
    created_at: '2024-01-16T10:00:00Z',
  }
];

// Expected channel aggregation:
// instagram: { orders: 2, revenue: 150, avgOrderValue: 75, ... }
```

## Definition of Done

- [ ] API endpoint enhanced with channel attribution
- [ ] Backward compatibility maintained
- [ ] Channel metrics calculated accurately
- [ ] Error handling preserves API stability
- [ ] Performance impact is acceptable
- [ ] Unit and integration tests pass
- [ ] Response schema documented

## Dependencies
- **Story 1**: Data Model & Types (for interfaces)
- **Story 2**: Channel Classification Logic (for classification functions)

## Risk Assessment
- **Medium Risk**: API changes could affect existing functionality
- **Mitigation**: 
  - Extend rather than modify existing response
  - Comprehensive testing of backward compatibility
  - Feature flag for channel data (optional)
- **Performance Risk**: Additional processing per order
- **Mitigation**: Efficient aggregation algorithms, monitoring response times

## Estimated Effort
- **Size**: Medium-Large (6-8 hours)
- **Complexity**: Medium-High (data aggregation and API design)