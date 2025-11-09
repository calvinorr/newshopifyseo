// Integration tests for the enhanced analytics API endpoint
// Tests the complete flow: Shopify orders → channel classification → aggregated metrics

const { createMocks } = require('node-mocks-http');

// Mock the Shopify API calls
jest.mock('@/lib/shopify', () => ({
  ...jest.requireActual('@/lib/shopify'),
  fetchShopifyData: jest.fn()
}));

// Mock the channel attribution
jest.mock('@/lib/channel-attribution', () => ({
  classifyOrderChannel: jest.fn()
}));

describe('/api/analytics - Channel Attribution Integration', () => {
  let mockFetchShopifyData;
  let mockClassifyOrderChannel;

  beforeEach(() => {
    mockFetchShopifyData = require('@/lib/shopify').fetchShopifyData;
    mockClassifyOrderChannel = require('@/lib/channel-attribution').classifyOrderChannel;
    jest.clearAllMocks();
  });

  const mockShopifyOrders = [
    {
      id: 'order_1',
      created_at: '2024-01-15T10:00:00Z',
      total_price: '125.00',
      customer: { id: 'customer_1' },
      referring_site: 'https://example.com?utm_source=instagram&utm_medium=social',
      landing_site: 'https://store.myshopify.com/',
      source_name: 'web',
      line_items: [{ product_id: 1, price: '125.00', quantity: 1 }],
      shipping_address: { country: 'United States' }
    },
    {
      id: 'order_2',
      created_at: '2024-01-16T14:30:00Z',
      total_price: '75.50',
      customer: { id: 'customer_2' },
      referring_site: 'https://l.instagram.com/',
      landing_site: 'https://store.myshopify.com/products/shirt',
      source_name: 'web',
      line_items: [{ product_id: 1, price: '75.50', quantity: 1 }],
      shipping_address: { country: 'Canada' }
    },
    {
      id: 'order_3',
      created_at: '2024-01-17T09:15:00Z',
      total_price: '200.00',
      customer: { id: 'customer_3' },
      referring_site: 'https://facebook.com/',
      landing_site: 'https://store.myshopify.com/',
      source_name: 'web',
      line_items: [{ product_id: 1, price: '200.00', quantity: 1 }],
      shipping_address: { country: 'United States' }
    },
    {
      id: 'order_4',
      created_at: '2024-01-18T16:45:00Z',
      total_price: '50.00',
      customer: { id: 'customer_4' },
      referring_site: null,
      landing_site: 'https://store.myshopify.com/',
      source_name: 'web',
      line_items: [{ product_id: 2, price: '50.00', quantity: 1 }],
      billing_address: { country: 'United Kingdom' }
    }
  ];

  const mockShopifyProducts = [
    {
      id: 1,
      title: 'Premium T-Shirt',
      variants: [{ inventory_quantity: 100 }]
    },
    {
      id: 2,
      title: 'Basic Tee',
      variants: [{ inventory_quantity: 50 }]
    }
  ];

  const mockShopifyCustomers = [
    { id: 'customer_1', created_at: '2024-01-15T10:00:00Z' },
    { id: 'customer_2', created_at: '2024-01-16T14:30:00Z' },
    { id: 'customer_3', created_at: '2024-01-17T09:15:00Z' },
    { id: 'customer_4', created_at: '2024-01-18T16:45:00Z' }
  ];

  test('should process channel attribution and return extended analytics data', async () => {
    // Mock Shopify API responses
    mockFetchShopifyData
      .mockResolvedValueOnce({ orders: mockShopifyOrders })
      .mockResolvedValueOnce({ products: mockShopifyProducts })
      .mockResolvedValueOnce({ customers: mockShopifyCustomers })
      .mockResolvedValueOnce({ customers: mockShopifyCustomers });

    // Mock channel classifications
    mockClassifyOrderChannel
      .mockReturnValueOnce('instagram')  // order_1
      .mockReturnValueOnce('instagram')  // order_2
      .mockReturnValueOnce('facebook')   // order_3
      .mockReturnValueOnce('direct');    // order_4

    const { req, res } = createMocks({
      method: 'POST',
      body: {
        shop: 'test-store.myshopify.com',
        accessToken: 'shpat_test_token',
        dateRange: {
          start: '2024-01-01T00:00:00Z',
          end: '2024-01-31T23:59:59Z'
        }
      }
    });

    const { POST } = require('@/app/api/analytics/route');
    await POST(req);

    expect(res._getStatusCode()).toBe(200);
    
    const responseData = JSON.parse(res._getData());

    // Verify original analytics data structure is preserved
    expect(responseData).toHaveProperty('sales');
    expect(responseData).toHaveProperty('products');
    expect(responseData).toHaveProperty('customers');
    expect(responseData).toHaveProperty('dateRange');

    // Verify new channels array exists
    expect(responseData).toHaveProperty('channels');
    expect(Array.isArray(responseData.channels)).toBe(true);

    // Verify sales totals
    expect(responseData.sales.totalRevenue).toBe(450.5); // 125 + 75.5 + 200 + 50
    expect(responseData.sales.totalOrders).toBe(4);
    expect(responseData.sales.averageOrderValue).toBe(112.625); // 450.5 / 4

    // Verify channel data
    const channels = responseData.channels;
    expect(channels.length).toBeGreaterThan(0);

    // Find Instagram channel
    const instagramChannel = channels.find(c => c.channel === 'instagram');
    expect(instagramChannel).toBeDefined();
    expect(instagramChannel.orders).toBe(2);
    expect(instagramChannel.revenue).toBe(200.5); // 125 + 75.5
    expect(instagramChannel.averageOrderValue).toBe(100.25); // 200.5 / 2
    expect(instagramChannel.shareOfRevenue).toBeCloseTo(44.5, 1); // (200.5 / 450.5) * 100

    // Find Facebook channel
    const facebookChannel = channels.find(c => c.channel === 'facebook');
    expect(facebookChannel).toBeDefined();
    expect(facebookChannel.orders).toBe(1);
    expect(facebookChannel.revenue).toBe(200);
    expect(facebookChannel.shareOfRevenue).toBeCloseTo(44.4, 1);

    // Find Direct channel
    const directChannel = channels.find(c => c.channel === 'direct');
    expect(directChannel).toBeDefined();
    expect(directChannel.orders).toBe(1);
    expect(directChannel.revenue).toBe(50);
    expect(directChannel.shareOfRevenue).toBeCloseTo(11.1, 1);

    // Verify channels are sorted by revenue (descending)
    for (let i = 0; i < channels.length - 1; i++) {
      expect(channels[i].revenue).toBeGreaterThanOrEqual(channels[i + 1].revenue);
    }

    // Verify channel classification was called for each order
    expect(mockClassifyOrderChannel).toHaveBeenCalledTimes(4);
    expect(mockClassifyOrderChannel).toHaveBeenCalledWith({
      referring_site: 'https://example.com?utm_source=instagram&utm_medium=social',
      landing_site: 'https://store.myshopify.com/',
      source_name: 'web'
    });
  });

  test('should handle orders with no customer data', async () => {
    const ordersWithoutCustomers = mockShopifyOrders.map(order => ({
      ...order,
      customer: null
    }));

    mockFetchShopifyData
      .mockResolvedValueOnce({ orders: ordersWithoutCustomers })
      .mockResolvedValueOnce({ products: [] })
      .mockResolvedValueOnce({ customers: [] })
      .mockResolvedValueOnce({ customers: [] });

    mockClassifyOrderChannel.mockReturnValue('instagram');

    const { req, res } = createMocks({
      method: 'POST',
      body: {
        shop: 'test-store.myshopify.com',
        accessToken: 'shpat_test_token',
        dateRange: {
          start: '2024-01-01T00:00:00Z',
          end: '2024-01-31T23:59:59Z'
        }
      }
    });

    const { POST } = require('@/app/api/analytics/route');
    await POST(req);

    expect(res._getStatusCode()).toBe(200);
    
    const responseData = JSON.parse(res._getData());
    const instagramChannel = responseData.channels.find(c => c.channel === 'instagram');
    
    expect(instagramChannel).toBeDefined();
    expect(instagramChannel.newCustomers).toBe(0);
    expect(instagramChannel.returningCustomers).toBe(0);
  });

  test('should handle empty order dataset', async () => {
    mockFetchShopifyData
      .mockResolvedValueOnce({ orders: [] })
      .mockResolvedValueOnce({ products: [] })
      .mockResolvedValueOnce({ customers: [] })
      .mockResolvedValueOnce({ customers: [] });

    const { req, res } = createMocks({
      method: 'POST',
      body: {
        shop: 'test-store.myshopify.com',
        accessToken: 'shpat_test_token',
        dateRange: {
          start: '2024-01-01T00:00:00Z',
          end: '2024-01-31T23:59:59Z'
        }
      }
    });

    const { POST } = require('@/app/api/analytics/route');
    await POST(req);

    expect(res._getStatusCode()).toBe(200);
    
    const responseData = JSON.parse(res._getData());
    
    expect(responseData.sales.totalRevenue).toBe(0);
    expect(responseData.sales.totalOrders).toBe(0);
    expect(responseData.channels).toEqual([]);
    expect(mockClassifyOrderChannel).not.toHaveBeenCalled();
  });

  test('should handle channel classification errors gracefully', async () => {
    mockFetchShopifyData
      .mockResolvedValueOnce({ orders: mockShopifyOrders })
      .mockResolvedValueOnce({ products: [] })
      .mockResolvedValueOnce({ customers: [] })
      .mockResolvedValueOnce({ customers: [] });

    // Mock classification to throw error for first order, succeed for others
    mockClassifyOrderChannel
      .mockImplementationOnce(() => { throw new Error('Classification failed'); })
      .mockReturnValueOnce('instagram')
      .mockReturnValueOnce('facebook')
      .mockReturnValueOnce('direct');

    const { req, res } = createMocks({
      method: 'POST',
      body: {
        shop: 'test-store.myshopify.com',
        accessToken: 'shpat_test_token',
        dateRange: {
          start: '2024-01-01T00:00:00Z',
          end: '2024-01-31T23:59:59Z'
        }
      }
    });

    const { POST } = require('@/app/api/analytics/route');
    await POST(req);

    expect(res._getStatusCode()).toBe(200);
    
    const responseData = JSON.parse(res._getData());
    
    // Should have processed 3 out of 4 orders (one failed classification)
    const totalChannelRevenue = responseData.channels.reduce((sum, c) => sum + c.revenue, 0);
    expect(totalChannelRevenue).toBe(325.5); // Total minus the failed order (125)
    
    // Error should be logged but not break the API
    expect(mockClassifyOrderChannel).toHaveBeenCalledTimes(4);
  });

  test('should calculate customer types correctly', async () => {
    // Create orders with repeat customers
    const ordersWithReturningCustomers = [
      {
        id: 'order_1',
        created_at: '2024-01-15T10:00:00Z',
        total_price: '100.00',
        customer: { id: 'customer_1' },
        referring_site: 'https://instagram.com/',
        source_name: 'web'
      },
      {
        id: 'order_2',
        created_at: '2024-01-20T10:00:00Z', // Later order
        total_price: '150.00',
        customer: { id: 'customer_1' }, // Same customer
        referring_site: 'https://instagram.com/',
        source_name: 'web'
      }
    ];

    mockFetchShopifyData
      .mockResolvedValueOnce({ orders: ordersWithReturningCustomers })
      .mockResolvedValueOnce({ products: [] })
      .mockResolvedValueOnce({ customers: [] })
      .mockResolvedValueOnce({ customers: [] });

    mockClassifyOrderChannel.mockReturnValue('instagram');

    const { req, res } = createMocks({
      method: 'POST',
      body: {
        shop: 'test-store.myshopify.com',
        accessToken: 'shpat_test_token',
        dateRange: {
          start: '2024-01-01T00:00:00Z',
          end: '2024-01-31T23:59:59Z'
        }
      }
    });

    const { POST } = require('@/app/api/analytics/route');
    await POST(req);

    const responseData = JSON.parse(res._getData());
    const instagramChannel = responseData.channels.find(c => c.channel === 'instagram');
    
    expect(instagramChannel.orders).toBe(2);
    expect(instagramChannel.newCustomers).toBe(1); // customer_1 counted once as new
    expect(instagramChannel.returningCustomers).toBe(1); // customer_1 counted once as returning
  });

  test('should validate required request parameters', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: {
        // Missing shop and accessToken
        dateRange: {
          start: '2024-01-01T00:00:00Z',
          end: '2024-01-31T23:59:59Z'
        }
      }
    });

    const { POST } = require('@/app/api/analytics/route');
    await POST(req);

    expect(res._getStatusCode()).toBe(400);
    
    const responseData = JSON.parse(res._getData());
    expect(responseData.error).toBe('Shop and access token are required');
  });

  test('should validate shop domain format', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: {
        shop: 'invalid-shop-domain',
        accessToken: 'shpat_test_token',
        dateRange: {
          start: '2024-01-01T00:00:00Z',
          end: '2024-01-31T23:59:59Z'
        }
      }
    });

    const { POST } = require('@/app/api/analytics/route');
    await POST(req);

    expect(res._getStatusCode()).toBe(400);
    
    const responseData = JSON.parse(res._getData());
    expect(responseData.error).toBe('Shop domain must end with .myshopify.com');
  });

  test('should validate access token format', async () => {
    const { req, res } = createMocks({
      method: 'POST',
      body: {
        shop: 'test-store.myshopify.com',
        accessToken: 'invalid_token_format',
        dateRange: {
          start: '2024-01-01T00:00:00Z',
          end: '2024-01-31T23:59:59Z'
        }
      }
    });

    const { POST } = require('@/app/api/analytics/route');
    await POST(req);

    expect(res._getStatusCode()).toBe(400);
    
    const responseData = JSON.parse(res._getData());
    expect(responseData.error).toBe('Access token must start with shpat_');
  });

  test('should handle Shopify API errors', async () => {
    mockFetchShopifyData.mockRejectedValue(new Error('Shopify API error (401): Unauthorized'));

    const { req, res } = createMocks({
      method: 'POST',
      body: {
        shop: 'test-store.myshopify.com',
        accessToken: 'shpat_test_token',
        dateRange: {
          start: '2024-01-01T00:00:00Z',
          end: '2024-01-31T23:59:59Z'
        }
      }
    });

    const { POST } = require('@/app/api/analytics/route');
    await POST(req);

    expect(res._getStatusCode()).toBe(401);
    
    const responseData = JSON.parse(res._getData());
    expect(responseData.error).toContain('Unauthorized');
  });
});