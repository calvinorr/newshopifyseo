# Story 5: Testing & Validation

## User Story
As a developer, I want comprehensive testing and validation for the channel attribution system so that I can ensure accuracy, reliability, and proper Instagram attribution before deploying to production.

## Acceptance Criteria

### 1. Unit Testing Coverage
- [ ] Channel classification logic tests (all scenarios)
- [ ] UTM parameter parsing tests (edge cases)
- [ ] API aggregation logic tests (revenue calculations)
- [ ] Frontend component tests (rendering and interactions)
- [ ] Store helper function tests (channel getters)

### 2. Integration Testing
- [ ] End-to-end API flow with mock Shopify data
- [ ] Frontend-to-API integration with channel data
- [ ] Error handling across the full stack
- [ ] Performance testing with large datasets

### 3. Real-World Validation
- [ ] Test with actual Shopify store data
- [ ] Validate Instagram attribution accuracy
- [ ] Verify UTM tracking functionality
- [ ] Cross-check against known traffic sources

### 4. Documentation & Test Data
- [ ] Document test scenarios and expected results
- [ ] Create comprehensive test dataset
- [ ] Document validation procedures
- [ ] Create troubleshooting guide

## Implementation Details

### Test File Structure

```
src/
├── __tests__/
│   ├── lib/
│   │   ├── channel-attribution.test.ts
│   │   └── store.test.ts
│   ├── components/
│   │   ├── channel-table.test.tsx
│   │   └── analytics-dashboard.test.tsx
│   └── api/
│       └── analytics.test.ts
└── test-utils/
    ├── mock-data.ts
    └── test-helpers.ts
```

### File: `src/__tests__/lib/channel-attribution.test.ts`

```typescript
import { 
  parseUtmParams, 
  classifyChannelFromUrl, 
  classifyOrderChannel,
  extractDomain 
} from '@/lib/channel-attribution';

describe('Channel Attribution', () => {
  describe('parseUtmParams', () => {
    test('parses standard UTM parameters', () => {
      const result = parseUtmParams('https://example.com?utm_source=instagram&utm_medium=social');
      expect(result).toEqual({
        utm_source: 'instagram',
        utm_medium: 'social',
      });
    });

    test('handles malformed URLs gracefully', () => {
      expect(parseUtmParams('not-a-url')).toEqual({});
      expect(parseUtmParams('')).toEqual({});
    });

    test('handles fragment-based UTMs', () => {
      const result = parseUtmParams('https://example.com#utm_source=facebook');
      expect(result.utm_source).toBe('facebook');
    });
  });

  describe('classifyChannelFromUrl', () => {
    test('identifies Instagram via UTM source', () => {
      expect(classifyChannelFromUrl('', 'instagram')).toBe('instagram');
      expect(classifyChannelFromUrl('', 'ig')).toBe('instagram');
      expect(classifyChannelFromUrl('', 'insta')).toBe('instagram');
    });

    test('identifies Instagram via referrer domain', () => {
      expect(classifyChannelFromUrl('https://l.instagram.com/')).toBe('instagram');
      expect(classifyChannelFromUrl('https://instagram.com/')).toBe('instagram');
    });

    test('identifies Google Paid correctly', () => {
      expect(classifyChannelFromUrl('', 'google', 'cpc')).toBe('google_paid');
      expect(classifyChannelFromUrl('', 'google_ads', 'paid')).toBe('google_paid');
    });

    test('defaults to unknown for unrecognized sources', () => {
      expect(classifyChannelFromUrl('https://random-site.com')).toBe('unknown');
    });
  });

  describe('classifyOrderChannel', () => {
    test('processes complete Shopify order data', () => {
      const order = {
        referring_site: 'https://example.com?utm_source=instagram&utm_medium=social',
        landing_site: 'https://store.myshopify.com/',
        source_name: 'web',
      };
      expect(classifyOrderChannel(order)).toBe('instagram');
    });

    test('handles missing order data', () => {
      const order = {};
      expect(classifyOrderChannel(order)).toBe('unknown');
    });

    test('classifies direct traffic', () => {
      const order = {
        referring_site: null,
        source_name: 'web',
      };
      expect(classifyOrderChannel(order)).toBe('direct');
    });
  });
});
```

### File: `src/__tests__/api/analytics.test.ts`

```typescript
import { POST } from '@/app/api/analytics/route';
import { mockShopifyOrders } from '@/test-utils/mock-data';

// Mock external dependencies
jest.mock('@/lib/shopify', () => ({
  fetchShopifyOrders: jest.fn(),
}));

describe('/api/analytics', () => {
  test('returns channel data with valid Shopify orders', async () => {
    const mockRequest = new Request('http://localhost:3000/api/analytics', {
      method: 'POST',
      body: JSON.stringify({
        domain: 'test-store.myshopify.com',
        accessToken: 'test-token',
        dateRange: { start: '2024-01-01', end: '2024-01-31' },
      }),
    });

    // Mock successful Shopify response
    require('@/lib/shopify').fetchShopifyOrders.mockResolvedValue(mockShopifyOrders);

    const response = await POST(mockRequest);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.channels).toBeInstanceOf(Array);
    expect(data.channels.length).toBeGreaterThan(0);
    
    // Verify channel data structure
    const instagramChannel = data.channels.find(c => c.channel === 'instagram');
    if (instagramChannel) {
      expect(instagramChannel).toHaveProperty('orders');
      expect(instagramChannel).toHaveProperty('revenue');
      expect(instagramChannel).toHaveProperty('shareOfRevenue');
    }
  });

  test('handles empty order dataset', async () => {
    require('@/lib/shopify').fetchShopifyOrders.mockResolvedValue([]);
    
    // ... test implementation
    expect(data.channels).toEqual([]);
  });

  test('calculates revenue share correctly', async () => {
    const testOrders = [
      {
        id: '1',
        total_price: '100.00',
        referring_site: 'https://example.com?utm_source=instagram',
      },
      {
        id: '2',
        total_price: '200.00',
        referring_site: 'https://example.com?utm_source=facebook',
      }
    ];

    require('@/lib/shopify').fetchShopifyOrders.mockResolvedValue(testOrders);

    // ... test implementation
    const instagramChannel = data.channels.find(c => c.channel === 'instagram');
    expect(instagramChannel.shareOfRevenue).toBeCloseTo(33.33, 1); // 100/300 = 33.33%
  });
});
```

### File: `src/test-utils/mock-data.ts`

```typescript
export const mockShopifyOrders = [
  {
    id: 'order_1',
    created_at: '2024-01-15T10:00:00Z',
    total_price: '125.00',
    customer: { id: 'customer_1' },
    referring_site: 'https://example.com?utm_source=instagram&utm_medium=social&utm_campaign=bio_link',
    landing_site: 'https://store.myshopify.com/',
    source_name: 'web',
  },
  {
    id: 'order_2', 
    created_at: '2024-01-16T14:30:00Z',
    total_price: '75.50',
    customer: { id: 'customer_2' },
    referring_site: 'https://l.instagram.com/',
    landing_site: 'https://store.myshopify.com/products/example',
    source_name: 'web',
  },
  {
    id: 'order_3',
    created_at: '2024-01-17T09:15:00Z', 
    total_price: '200.00',
    customer: { id: 'customer_3' },
    referring_site: 'https://facebook.com/',
    source_name: 'web',
  },
  {
    id: 'order_4',
    created_at: '2024-01-18T16:45:00Z',
    total_price: '50.00', 
    customer: { id: 'customer_4' },
    referring_site: null,
    source_name: 'web',
  },
];

export const expectedChannelResults = [
  {
    channel: 'instagram',
    orders: 2,
    revenue: 200.50, // 125 + 75.50
    shareOfRevenue: 44.55, // 200.50/450 * 100
  },
  {
    channel: 'facebook', 
    orders: 1,
    revenue: 200.00,
    shareOfRevenue: 44.44,
  },
  {
    channel: 'direct',
    orders: 1, 
    revenue: 50.00,
    shareOfRevenue: 11.11,
  },
];
```

## Real-World Validation Plan

### Phase 1: Demo Data Testing
1. **Test with known scenarios**:
   - Create orders with specific UTM parameters
   - Verify correct channel attribution
   - Check revenue calculations

2. **Edge case validation**:
   - Malformed UTM parameters
   - Missing referrer data
   - Duplicate orders
   - Large datasets (500+ orders)

### Phase 2: Live Store Testing  
1. **Preparation**:
   - Create test Instagram links with UTM parameters
   - Document current traffic sources for comparison
   - Set baseline expectations

2. **Test Process**:
   ```bash
   # Create test Instagram link
   https://your-store.myshopify.com/?utm_source=instagram&utm_medium=social&utm_campaign=test_attribution
   
   # Steps:
   1. Click test link from Instagram
   2. Add product to cart
   3. Complete checkout (test order)
   4. Wait for order processing
   5. Check dashboard attribution
   ```

3. **Validation Checklist**:
   - [ ] Test order appears in Instagram channel
   - [ ] Revenue attributed correctly  
   - [ ] Share of revenue calculated properly
   - [ ] Order count increments correctly

### Phase 3: Historical Data Analysis
1. **Compare with known data**:
   - Cross-reference with Google Analytics (if available)
   - Compare with manual tracking records
   - Validate against Shopify's native attribution

2. **Accuracy metrics**:
   - Instagram attribution accuracy: >90%
   - Total revenue reconciliation: 100%
   - Channel classification coverage: >95%

## Performance Testing

### Load Testing
```typescript
// Test with large datasets
const performanceTest = async () => {
  const largeOrderSet = generateMockOrders(1000); // 1000 orders
  const startTime = performance.now();
  
  const result = await processChannelAttribution(largeOrderSet);
  
  const endTime = performance.now();
  const processingTime = endTime - startTime;
  
  // Assertions
  expect(processingTime).toBeLessThan(2000); // < 2 seconds
  expect(result.channels.length).toBeGreaterThan(0);
};
```

## Definition of Done

- [ ] All unit tests written and passing (>90% coverage)
- [ ] Integration tests cover main user flows
- [ ] Real-world validation completed with test store
- [ ] Performance benchmarks meet requirements
- [ ] Documentation for testing procedures complete
- [ ] Known issues and limitations documented
- [ ] Troubleshooting guide created

## Dependencies
- **Stories 1-4**: All previous implementation stories
- **Test Environment**: Access to test Shopify store

## Risk Assessment
- **Data Accuracy Risk**: Incorrect attribution could mislead business decisions
- **Mitigation**: Comprehensive validation with known data sources
- **Performance Risk**: Large order datasets could slow API response
- **Mitigation**: Load testing and optimization
- **Integration Risk**: Changes could break existing functionality
- **Mitigation**: Backward compatibility testing

## Estimated Effort
- **Size**: Large (8-10 hours)
- **Complexity**: Medium-High (comprehensive testing across multiple layers)

## Success Criteria
1. **Functional**: All tests pass, Instagram attribution works correctly
2. **Performance**: API response time <3 seconds for 6 months of orders
3. **Accuracy**: >90% attribution accuracy compared to known sources
4. **Reliability**: Zero breaking changes to existing functionality