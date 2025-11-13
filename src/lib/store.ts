import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import React from 'react';
import { ExtendedAnalyticsData, ChannelMetrics, ChannelKey } from './shopify';

interface DateRange {
  start: Date;
  end: Date;
}

interface AnalyticsStore {
  // Data
  analyticsData: ExtendedAnalyticsData | null;
  isLoading: boolean;
  error: string | null;
  
  // Filters
  dateRange: DateRange;
  selectedMetrics: string[];
  
  // Shopify connection
  shopifyConfig: {
    shop: string;
    accessToken: string;
  } | null;
  
  // Actions
  setAnalyticsData: (data: ExtendedAnalyticsData) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setDateRange: (range: DateRange) => void;
  setSelectedMetrics: (metrics: string[]) => void;
  setShopifyConfig: (config: { shop: string; accessToken: string }) => void;
  clearCredentials: () => void;

  // Data fetching
  fetchAnalyticsData: () => Promise<void>;
  refreshData: () => Promise<void>;

  // Channel helper functions
  getChannelByName: (channelName: ChannelKey) => ChannelMetrics | undefined;
  getTopChannels: (limit?: number) => ChannelMetrics[];
  getTotalChannelRevenue: () => number;
}

export const useAnalyticsStore = create<AnalyticsStore>()(
  persist(
    (set, get) => ({
  // Initial state
  analyticsData: null,
  isLoading: false,
  error: null,
  dateRange: {
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    end: new Date(),
  },
  selectedMetrics: ['revenue', 'orders', 'customers', 'products'],
  shopifyConfig: null,
  
  // Actions
  setAnalyticsData: (data) => set({ analyticsData: data, error: null }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error, isLoading: false }),
  setDateRange: (range) => set({ dateRange: range }),
  setSelectedMetrics: (metrics) => set({ selectedMetrics: metrics }),
  setShopifyConfig: (config) => set({ shopifyConfig: config }),
  clearCredentials: () => set({
    shopifyConfig: null,
    analyticsData: null,
    error: null,
    isLoading: false
  }),

  // Data fetching functions
  fetchAnalyticsData: async () => {
    const { shopifyConfig, dateRange } = get();
    
    if (!shopifyConfig) {
      set({ error: 'Shopify configuration not set' });
      return;
    }
    
    set({ isLoading: true, error: null });
    
    try {
      const response = await fetch('/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          shop: shopifyConfig.shop,
          accessToken: shopifyConfig.accessToken,
          dateRange: {
            start: dateRange.start.toISOString(),
            end: dateRange.end.toISOString(),
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = errorData.error || `API Error (${response.status})`;

        // Check for authentication/permission errors
        if (response.status === 401 || response.status === 403) {
          throw new Error(`Authentication failed: ${errorMessage}. Please check your access token and permissions.`);
        }

        throw new Error(errorMessage);
      }

      const data = await response.json();
      set({ analyticsData: data, isLoading: false });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      set({
        error: errorMessage,
        isLoading: false
      });
    }
  },
  
  refreshData: async () => {
    const { fetchAnalyticsData } = get();
    await fetchAnalyticsData();
  },

  // Channel helper functions
  getChannelByName: (channelName: ChannelKey) => {
    const data = get().analyticsData;
    return data?.channels?.find((c: any) => c.channel === channelName);
  },

  getTopChannels: (limit = 10) => {
    const data = get().analyticsData;
    return data?.channels?.slice(0, limit) || [];
  },

  getTotalChannelRevenue: () => {
    const data = get().analyticsData;
    return data?.channels?.reduce((sum: any, c: any) => sum + c.revenue, 0) || 0;
  },
    }),
    {
      name: 'shopify-analytics-storage',
      partialize: (state) => ({ 
        shopifyConfig: state.shopifyConfig,
        dateRange: {
          start: state.dateRange.start.toISOString(),
          end: state.dateRange.end.toISOString(),
        },
        selectedMetrics: state.selectedMetrics
      }),
      merge: (persistedState, currentState) => ({
        ...currentState,
        ...(persistedState as any),
        dateRange: {
          start: new Date((persistedState as any)?.dateRange?.start || Date.now() - 30 * 24 * 60 * 60 * 1000),
          end: new Date((persistedState as any)?.dateRange?.end || Date.now()),
        },
      }),
    }
  )
);

// Selector hooks for specific data
export const useAnalyticsData = () => useAnalyticsStore((state) => state.analyticsData);
export const useIsLoading = () => useAnalyticsStore((state) => state.isLoading);
export const useError = () => useAnalyticsStore((state) => state.error);
export const useDateRange = () => useAnalyticsStore((state) => state.dateRange);
export const useSelectedMetrics = () => useAnalyticsStore((state) => state.selectedMetrics);
export const useShopifyConfig = () => useAnalyticsStore((state) => state.shopifyConfig);

// Auto-load hook - automatically fetches data if config exists
export const useAutoLoadData = () => {
  const { shopifyConfig, analyticsData, fetchAnalyticsData } = useAnalyticsStore();
  
  React.useEffect(() => {
    if (shopifyConfig && !analyticsData) {
      fetchAnalyticsData();
    }
  }, [shopifyConfig, analyticsData, fetchAnalyticsData]);
};