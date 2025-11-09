# Story 4: Frontend Integration for Channel Metrics

## User Story
As a store owner, I want to see Instagram-specific metrics prominently in my analytics dashboard so that I can understand if my Instagram marketing efforts are driving sales and how they compare to other channels.

## Acceptance Criteria

### 1. Instagram-Focused Metrics Cards
- [ ] **Instagram Revenue Card**: Display total revenue attributed to Instagram
- [ ] **Instagram Orders Card**: Show number of orders from Instagram traffic
- [ ] **Instagram Share Card**: Display Instagram's percentage of total revenue
- [ ] Cards only appear when Instagram data exists (not empty states)

### 2. Channel Comparison Table
- [ ] Display all channels with revenue > 0
- [ ] Columns: Channel, Orders, Revenue, Share of Revenue (%)
- [ ] Sort by revenue (highest first)
- [ ] Responsive design for mobile viewing
- [ ] Limit to top 8-10 channels for clarity

### 3. State Management Integration
- [ ] Update Zustand store to handle channel data
- [ ] Maintain existing analytics data structure
- [ ] Handle loading states for channel metrics
- [ ] Error handling for channel data failures

### 4. User Experience
- [ ] Seamless integration with existing dashboard layout
- [ ] Consistent styling with current design system
- [ ] Graceful fallback when channel data unavailable
- [ ] Maintain existing dashboard performance

## Implementation Details

### File: `src/lib/store.ts`

Update the analytics store to handle extended data:

```typescript
import { ExtendedAnalyticsData, ChannelMetrics } from './shopify';

interface AnalyticsStore {
  // ... existing fields ...
  analyticsData: ExtendedAnalyticsData | null;
  
  // Helper getters for channel data
  getChannelByName: (channelName: string) => ChannelMetrics | undefined;
  getTopChannels: (limit?: number) => ChannelMetrics[];
  getTotalChannelRevenue: () => number;
}

// Implementation
const useAnalyticsStore = create<AnalyticsStore>((set, get) => ({
  // ... existing implementation ...

  getChannelByName: (channelName: string) => {
    const data = get().analyticsData;
    return data?.channels?.find(c => c.channel === channelName);
  },

  getTopChannels: (limit = 10) => {
    const data = get().analyticsData;
    return data?.channels?.slice(0, limit) || [];
  },

  getTotalChannelRevenue: () => {
    const data = get().analyticsData;
    return data?.channels?.reduce((sum, c) => sum + c.revenue, 0) || 0;
  },
}));
```

### File: `src/components/dashboard/analytics-dashboard.tsx`

Add Instagram metrics and channel table:

```tsx
import { useAnalyticsStore } from '@/lib/store';
import { MetricsCard } from './metrics-card';
import { ChannelTable } from './channel-table'; // New component

export function AnalyticsDashboard() {
  const { analyticsData, getChannelByName, getTopChannels } = useAnalyticsStore();
  
  // Get Instagram-specific data
  const instagramChannel = getChannelByName('instagram');
  const topChannels = getTopChannels(8);

  return (
    <div className="space-y-6">
      {/* Existing metrics cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* ... existing cards (Total Revenue, Orders, etc.) ... */}
        
        {/* Instagram-specific cards - only show if data exists */}
        {instagramChannel && (
          <>
            <MetricsCard
              title="Instagram Revenue"
              value={`$${instagramChannel.revenue.toLocaleString()}`}
              icon={<Instagram className="w-5 h-5" />}
              trend={`${instagramChannel.shareOfRevenue.toFixed(1)}% of total`}
              trendDirection="neutral"
            />
            <MetricsCard
              title="Instagram Orders"
              value={instagramChannel.orders.toString()}
              icon={<ShoppingCart className="w-5 h-5" />}
              trend={`$${instagramChannel.averageOrderValue.toFixed(0)} avg`}
              trendDirection="neutral"
            />
          </>
        )}
      </div>

      {/* Existing charts section */}
      {/* ... sales chart, products table ... */}

      {/* New channel attribution section */}
      {topChannels.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Traffic Source Performance</CardTitle>
            <CardDescription>
              Revenue attribution by traffic channel
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChannelTable channels={topChannels} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
```

### File: `src/components/dashboard/channel-table.tsx` (New Component)

```tsx
import { ChannelMetrics } from '@/lib/shopify';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

interface ChannelTableProps {
  channels: ChannelMetrics[];
}

export function ChannelTable({ channels }: ChannelTableProps) {
  const channelDisplayNames = {
    instagram: 'Instagram',
    facebook: 'Facebook', 
    tiktok: 'TikTok',
    google_paid: 'Google Ads',
    google_organic: 'Google Organic',
    email: 'Email',
    direct: 'Direct',
    other_social: 'Other Social',
    other_referral: 'Referral',
    unknown: 'Unknown',
  };

  const getChannelColor = (channel: string) => {
    const colors = {
      instagram: 'bg-pink-500',
      facebook: 'bg-blue-600',
      tiktok: 'bg-black',
      google_paid: 'bg-green-600',
      google_organic: 'bg-blue-500',
      email: 'bg-purple-600',
      direct: 'bg-gray-600',
      other_social: 'bg-orange-500',
      other_referral: 'bg-yellow-600',
      unknown: 'bg-gray-400',
    };
    return colors[channel as keyof typeof colors] || 'bg-gray-400';
  };

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Channel</TableHead>
            <TableHead className="text-right">Orders</TableHead>
            <TableHead className="text-right">Revenue</TableHead>
            <TableHead className="text-right">Share</TableHead>
            <TableHead className="text-right">Avg Order</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {channels.map((channel) => (
            <TableRow key={channel.channel}>
              <TableCell>
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${getChannelColor(channel.channel)}`} />
                  <span className="font-medium">
                    {channelDisplayNames[channel.channel] || channel.channel}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-right">{channel.orders}</TableCell>
              <TableCell className="text-right">
                ${channel.revenue.toLocaleString()}
              </TableCell>
              <TableCell className="text-right">
                <Badge variant="secondary">
                  {channel.shareOfRevenue.toFixed(1)}%
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                ${channel.averageOrderValue.toFixed(0)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
```

### Instagram Icon Component

Add Instagram icon to existing UI components or use Lucide's social icons:

```tsx
import { Instagram } from 'lucide-react';
// or create custom Instagram icon if needed
```

## Testing Requirements

### 1. Component Testing
- [ ] Test Instagram cards appear only when data exists
- [ ] Test channel table renders correctly with various data sets
- [ ] Test responsive behavior on mobile devices
- [ ] Test loading states and error scenarios

### 2. Integration Testing
- [ ] Test store integration with channel data
- [ ] Verify data flow from API to components
- [ ] Test channel helper functions in store
- [ ] Validate UI updates when data changes

### 3. Visual Testing
- [ ] Verify channel table styling consistency
- [ ] Test Instagram card visual design
- [ ] Ensure mobile responsiveness
- [ ] Validate accessibility (colors, contrast, screen readers)

### 4. Edge Cases
```typescript
// Test scenarios
const testCases = [
  {
    name: 'No Instagram data',
    channels: [{ channel: 'facebook', revenue: 100, ... }],
    expectInstagramCards: false,
  },
  {
    name: 'Instagram with zero revenue',
    channels: [{ channel: 'instagram', revenue: 0, ... }],
    expectInstagramCards: false,
  },
  {
    name: 'Single Instagram order',
    channels: [{ channel: 'instagram', revenue: 50, orders: 1, ... }],
    expectInstagramCards: true,
  },
];
```

## Definition of Done

- [ ] Instagram metrics cards implemented and functional
- [ ] Channel comparison table displays all relevant data
- [ ] Zustand store updated to handle channel data
- [ ] Components integrate seamlessly with existing dashboard
- [ ] Responsive design works on all screen sizes
- [ ] Loading and error states handled gracefully
- [ ] Visual design matches existing design system
- [ ] Component tests written and passing

## Dependencies
- **Story 1**: Data Model & Types (for TypeScript interfaces)
- **Story 3**: API Enhancement (for channel data availability)

## Risk Assessment
- **Low Risk**: Frontend changes with existing patterns
- **Mitigation**: Follow established component patterns, comprehensive testing
- **UX Risk**: Information overload with too many metrics
- **Mitigation**: Focus on Instagram specifically, limit channel table size

## Estimated Effort
- **Size**: Medium (4-6 hours)
- **Complexity**: Medium (React components with state management)