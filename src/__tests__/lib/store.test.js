// Tests for Zustand store with ExtendedAnalyticsData and channel helper functions

import { act, renderHook } from '@testing-library/react';
import { useAnalyticsStore } from '@/lib/store';

// Mock fetch for API calls
global.fetch = jest.fn();

describe('Analytics Store with Channel Attribution', () => {
  beforeEach(() => {
    // Reset store state before each test
    useAnalyticsStore.setState({
      analyticsData: null,
      isLoading: false,
      error: null,
      shopifyConfig: null,
    });
    
    fetch.mockClear();
  });

  const mockExtendedAnalyticsData = {
    sales: {
      totalRevenue: 5500,
      totalOrders: 25,
      averageOrderValue: 220,
      conversionRate: 2.5,
      period: '2024-01-01 to 2024-01-31',
    },
    products: [
      {
        id: '1',
        title: 'Premium T-Shirt',
        totalSales: 15,
        totalRevenue: 450,
        inventoryLevel: 100,
      },
    ],
    customers: {
      totalCustomers: 20,
      newCustomers: 18,
      returningCustomers: 2,
      averageLifetimeValue: 275,
      topLocations: [{ country: 'United States', count: 15 }],
    },
    dateRange: {
      start: '2024-01-01',
      end: '2024-01-31',
    },
    channels: [
      {
        channel: 'instagram',
        orders: 8,
        revenue: 2000,
        averageOrderValue: 250,
        newCustomers: 7,
        returningCustomers: 1,
        shareOfRevenue: 36.4,
      },
      {
        channel: 'facebook',
        orders: 6,
        revenue: 1500,
        averageOrderValue: 250,
        newCustomers: 5,
        returningCustomers: 1,
        shareOfRevenue: 27.3,
      },
      {
        channel: 'google_paid',
        orders: 4,
        revenue: 800,
        averageOrderValue: 200,
        newCustomers: 4,
        returningCustomers: 0,
        shareOfRevenue: 14.5,
      },
      {
        channel: 'direct',
        orders: 3,
        revenue: 600,
        averageOrderValue: 200,
        newCustomers: 3,
        returningCustomers: 0,
        shareOfRevenue: 10.9,
      },
    ],
  };

  test('should handle ExtendedAnalyticsData structure', () => {
    const { result } = renderHook(() => useAnalyticsStore());

    act(() => {
      result.current.setAnalyticsData(mockExtendedAnalyticsData);
    });

    expect(result.current.analyticsData).toEqual(mockExtendedAnalyticsData);
    expect(result.current.analyticsData.channels).toHaveLength(4);
  });

  test('getChannelByName should return correct channel data', () => {
    const { result } = renderHook(() => useAnalyticsStore());

    act(() => {
      result.current.setAnalyticsData(mockExtendedAnalyticsData);
    });

    // Test Instagram channel
    const instagramChannel = result.current.getChannelByName('instagram');
    expect(instagramChannel).toBeDefined();
    expect(instagramChannel.channel).toBe('instagram');
    expect(instagramChannel.orders).toBe(8);
    expect(instagramChannel.revenue).toBe(2000);
    expect(instagramChannel.shareOfRevenue).toBe(36.4);

    // Test Facebook channel
    const facebookChannel = result.current.getChannelByName('facebook');
    expect(facebookChannel).toBeDefined();
    expect(facebookChannel.revenue).toBe(1500);

    // Test non-existent channel
    const nonExistentChannel = result.current.getChannelByName('tiktok');
    expect(nonExistentChannel).toBeUndefined();
  });

  test('getChannelByName should return undefined when no data', () => {
    const { result } = renderHook(() => useAnalyticsStore());

    const channel = result.current.getChannelByName('instagram');
    expect(channel).toBeUndefined();
  });

  test('getTopChannels should return channels in correct order and limit', () => {
    const { result } = renderHook(() => useAnalyticsStore());

    act(() => {
      result.current.setAnalyticsData(mockExtendedAnalyticsData);
    });

    // Default limit (10)
    const topChannels = result.current.getTopChannels();
    expect(topChannels).toHaveLength(4); // Only 4 channels in test data
    expect(topChannels[0].channel).toBe('instagram'); // Highest revenue
    expect(topChannels[1].channel).toBe('facebook');
    expect(topChannels[2].channel).toBe('google_paid');
    expect(topChannels[3].channel).toBe('direct');

    // Custom limit
    const topTwo = result.current.getTopChannels(2);
    expect(topTwo).toHaveLength(2);
    expect(topTwo[0].channel).toBe('instagram');
    expect(topTwo[1].channel).toBe('facebook');

    // Limit larger than available data
    const topTen = result.current.getTopChannels(10);
    expect(topTen).toHaveLength(4);
  });

  test('getTopChannels should return empty array when no data', () => {
    const { result } = renderHook(() => useAnalyticsStore());

    const topChannels = result.current.getTopChannels();
    expect(topChannels).toEqual([]);
  });

  test('getTotalChannelRevenue should calculate correctly', () => {
    const { result } = renderHook(() => useAnalyticsStore());

    act(() => {
      result.current.setAnalyticsData(mockExtendedAnalyticsData);
    });

    const totalRevenue = result.current.getTotalChannelRevenue();
    expect(totalRevenue).toBe(4900); // 2000 + 1500 + 800 + 600
  });

  test('getTotalChannelRevenue should return 0 when no data', () => {
    const { result } = renderHook(() => useAnalyticsStore());

    const totalRevenue = result.current.getTotalChannelRevenue();
    expect(totalRevenue).toBe(0);
  });

  test('fetchAnalyticsData should fetch ExtendedAnalyticsData from API', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockExtendedAnalyticsData,
    });

    const { result } = renderHook(() => useAnalyticsStore());

    // Set up Shopify config
    act(() => {
      result.current.setShopifyConfig({
        shop: 'test-store.myshopify.com',
        accessToken: 'shpat_test_token',
      });
    });

    // Fetch data
    await act(async () => {
      await result.current.fetchAnalyticsData();
    });

    expect(fetch).toHaveBeenCalledWith('/api/analytics', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        shop: 'test-store.myshopify.com',
        accessToken: 'shpat_test_token',
        dateRange: {
          start: expect.any(String),
          end: expect.any(String),
        },
      }),
    });

    expect(result.current.analyticsData).toEqual(mockExtendedAnalyticsData);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();

    // Test helper functions work with fetched data
    const instagramChannel = result.current.getChannelByName('instagram');
    expect(instagramChannel).toBeDefined();
    expect(instagramChannel.revenue).toBe(2000);
  });

  test('should handle API errors gracefully', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
    });

    const { result } = renderHook(() => useAnalyticsStore());

    act(() => {
      result.current.setShopifyConfig({
        shop: 'test-store.myshopify.com',
        accessToken: 'shpat_invalid_token',
      });
    });

    await act(async () => {
      await result.current.fetchAnalyticsData();
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe('Failed to fetch analytics data');
    expect(result.current.analyticsData).toBeNull();
  });

  test('should handle network errors', async () => {
    fetch.mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useAnalyticsStore());

    act(() => {
      result.current.setShopifyConfig({
        shop: 'test-store.myshopify.com',
        accessToken: 'shpat_test_token',
      });
    });

    await act(async () => {
      await result.current.fetchAnalyticsData();
    });

    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe('Network error');
    expect(result.current.analyticsData).toBeNull();
  });

  test('should not fetch data when no Shopify config', async () => {
    const { result } = renderHook(() => useAnalyticsStore());

    await act(async () => {
      await result.current.fetchAnalyticsData();
    });

    expect(fetch).not.toHaveBeenCalled();
    expect(result.current.error).toBe('Shopify configuration not set');
  });

  test('refreshData should call fetchAnalyticsData', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockExtendedAnalyticsData,
    });

    const { result } = renderHook(() => useAnalyticsStore());

    act(() => {
      result.current.setShopifyConfig({
        shop: 'test-store.myshopify.com',
        accessToken: 'shpat_test_token',
      });
    });

    await act(async () => {
      await result.current.refreshData();
    });

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(result.current.analyticsData).toEqual(mockExtendedAnalyticsData);
  });

  test('should handle loading states correctly', () => {
    const { result } = renderHook(() => useAnalyticsStore());

    expect(result.current.isLoading).toBe(false);

    act(() => {
      result.current.setLoading(true);
    });

    expect(result.current.isLoading).toBe(true);

    act(() => {
      result.current.setLoading(false);
    });

    expect(result.current.isLoading).toBe(false);
  });

  test('should handle date range updates', () => {
    const { result } = renderHook(() => useAnalyticsStore());

    const newDateRange = {
      start: new Date('2024-02-01'),
      end: new Date('2024-02-29'),
    };

    act(() => {
      result.current.setDateRange(newDateRange);
    });

    expect(result.current.dateRange).toEqual(newDateRange);
  });

  test('helper functions should handle edge cases', () => {
    const { result } = renderHook(() => useAnalyticsStore());

    // Set data with empty channels array
    act(() => {
      result.current.setAnalyticsData({
        ...mockExtendedAnalyticsData,
        channels: [],
      });
    });

    expect(result.current.getChannelByName('instagram')).toBeUndefined();
    expect(result.current.getTopChannels()).toEqual([]);
    expect(result.current.getTotalChannelRevenue()).toBe(0);

    // Set data with undefined channels
    act(() => {
      result.current.setAnalyticsData({
        ...mockExtendedAnalyticsData,
        channels: undefined,
      });
    });

    expect(result.current.getTopChannels()).toEqual([]);
  });
});