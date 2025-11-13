import { shopifyApi, Session } from '@shopify/shopify-api';
import { ApiVersion } from '@shopify/shopify-api';

// Initialize Shopify API client conditionally (only when needed)
export const getShopifyApi = () => {
  return shopifyApi({
    apiKey: process.env.SHOPIFY_API_KEY || 'dummy-key',
    apiSecretKey: process.env.SHOPIFY_API_SECRET || 'dummy-secret',
    scopes: ['read_orders', 'read_products', 'write_products', 'read_customers', 'read_analytics'],
    hostName: process.env.SHOPIFY_APP_URL || 'localhost:3000',
    apiVersion: ApiVersion.October23,
    isEmbeddedApp: false,
  });
};

// Create a proper session object
function createSession(shop: string, accessToken: string): Session {
  return new Session({
    id: `${shop}_session`,
    shop,
    state: 'active',
    isOnline: false,
    accessToken,
    scope: 'read_orders,read_products,write_products,read_customers,read_analytics',
  });
}

// Shopify GraphQL client for data fetching
export async function createShopifyClient(shop: string, accessToken: string) {
  const shopify = getShopifyApi();
  const session = createSession(shop, accessToken);
  
  const client = new shopify.clients.Graphql({
    session,
  });
  
  return client;
}

// REST API client for simpler queries
export async function createShopifyRestClient(shop: string, accessToken: string) {
  const shopify = getShopifyApi();
  const session = createSession(shop, accessToken);
  
  const client = new shopify.clients.Rest({
    session,
  });
  
  return client;
}

// Simplified client for direct API calls
export async function fetchShopifyData(endpoint: string, shop: string, accessToken: string) {
  // Use the latest stable API version (2024-10)
  const url = `https://${shop}/admin/api/2024-10/${endpoint}`;

  const response = await fetch(url, {
    headers: {
      'X-Shopify-Access-Token': accessToken,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    // Get more detailed error information
    let errorDetails = response.statusText;
    try {
      const errorBody = await response.json();
      errorDetails = errorBody.errors || errorBody.error || errorDetails;
    } catch {
      // If we can't parse the error body, use the status text
    }

    throw new Error(`Shopify API error (${response.status}): ${errorDetails}`);
  }

  return response.json();
}

// Types for our analytics data
export interface SalesMetrics {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  conversionRate: number;
  period: string;
}

export interface ProductMetrics {
  id: string;
  title: string;
  handle: string;
  body_html?: string;
  tags?: string;
  images?: any[];
  variants?: any[];
  metafields?: any[];
  // SEO metadata extracted from metafields
  seo_title?: string;
  seo_description?: string;
  totalSales: number;
  totalRevenue: number;
  inventoryLevel: number;
  profitMargin?: number;
}

export interface CustomerMetrics {
  totalCustomers: number;
  newCustomers: number;
  returningCustomers: number;
  averageLifetimeValue: number;
  topLocations: Array<{
    country: string;
    count: number;
  }>;
}

export interface AnalyticsData {
  sales: SalesMetrics;
  products: ProductMetrics[];
  customers: CustomerMetrics;
  dateRange: {
    start: string;
    end: string;
  };
}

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

// Extended analytics data with channel attribution
// This extends the base AnalyticsData for backward compatibility
export interface ExtendedAnalyticsData extends AnalyticsData {
  channels: ChannelMetrics[];
}