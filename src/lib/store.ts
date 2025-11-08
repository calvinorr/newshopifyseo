import { create } from 'zustand';
import { AnalyticsData } from './shopify';

interface DateRange {
  start: Date;
  end: Date;
}

interface AnalyticsStore {
  // Data
  analyticsData: AnalyticsData | null;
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
  setAnalyticsData: (data: AnalyticsData) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setDateRange: (range: DateRange) => void;
  setSelectedMetrics: (metrics: string[]) => void;
  setShopifyConfig: (config: { shop: string; accessToken: string }) => void;
  
  // Data fetching
  fetchAnalyticsData: () => Promise<void>;
  refreshData: () => Promise<void>;
}

export const useAnalyticsStore = create<AnalyticsStore>((set, get) => ({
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
        throw new Error('Failed to fetch analytics data');
      }
      
      const data = await response.json();
      set({ analyticsData: data, isLoading: false });
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        isLoading: false 
      });
    }
  },
  
  refreshData: async () => {
    const { fetchAnalyticsData } = get();
    await fetchAnalyticsData();
  },
}));

// Selector hooks for specific data
export const useAnalyticsData = () => useAnalyticsStore((state) => state.analyticsData);
export const useIsLoading = () => useAnalyticsStore((state) => state.isLoading);
export const useError = () => useAnalyticsStore((state) => state.error);
export const useDateRange = () => useAnalyticsStore((state) => state.dateRange);
export const useSelectedMetrics = () => useAnalyticsStore((state) => state.selectedMetrics);
export const useShopifyConfig = () => useAnalyticsStore((state) => state.shopifyConfig);