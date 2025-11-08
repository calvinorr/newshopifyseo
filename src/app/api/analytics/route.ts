import { NextRequest, NextResponse } from 'next/server';
import { fetchShopifyData } from '@/lib/shopify';
import { format, parseISO } from 'date-fns';

export async function POST(request: NextRequest) {
  try {
    const { shop, accessToken, dateRange } = await request.json();

    // Validate required fields
    if (!shop || !accessToken) {
      console.error('Missing required fields:', { shop: !!shop, accessToken: !!accessToken });
      return NextResponse.json(
        { error: 'Shop and access token are required' },
        { status: 400 }
      );
    }

    // Validate shop domain format
    if (!shop.endsWith('.myshopify.com')) {
      console.error('Invalid shop domain format:', shop);
      return NextResponse.json(
        { error: 'Shop domain must end with .myshopify.com' },
        { status: 400 }
      );
    }

    // Validate access token format
    if (!accessToken.startsWith('shpat_')) {
      console.error('Invalid access token format');
      return NextResponse.json(
        { error: 'Access token must start with shpat_' },
        { status: 400 }
      );
    }

    console.log('Fetching analytics data for shop:', shop);
    
    const startDate = format(parseISO(dateRange.start), 'yyyy-MM-dd');
    const endDate = format(parseISO(dateRange.end), 'yyyy-MM-dd');
    
    // Fetch orders data
    const ordersResponse = await fetchShopifyData(
      `orders.json?status=any&created_at_min=${startDate}&created_at_max=${endDate}&limit=250`,
      shop,
      accessToken
    );
    
    // Fetch products data
    const productsResponse = await fetchShopifyData(
      'products.json?limit=250',
      shop,
      accessToken
    );
    
    // Fetch customers data
    const customersResponse = await fetchShopifyData(
      `customers.json?created_at_min=${startDate}&created_at_max=${endDate}&limit=250`,
      shop,
      accessToken
    );
    
    // Process orders data
    const orders = ordersResponse.orders || [];
    const totalRevenue = orders.reduce((sum: number, order: Record<string, unknown>) =>
      sum + parseFloat((order.total_price as string) || '0'), 0
    );
    const totalOrders = orders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    // Process products data
    const products = productsResponse.products || [];
    const productMetrics = products.slice(0, 10).map((product: Record<string, unknown>) => {
      const productOrders = orders.filter((order: Record<string, unknown>) =>
        (order.line_items as Record<string, unknown>[])?.some((item: Record<string, unknown>) => item.product_id === product.id)
      );
      
      const productRevenue = productOrders.reduce((sum: number, order: Record<string, unknown>) => {
        const relevantItems = (order.line_items as Record<string, unknown>[])?.filter((item: Record<string, unknown>) =>
          item.product_id === product.id
        ) || [];
        return sum + relevantItems.reduce((itemSum: number, item: Record<string, unknown>) =>
          itemSum + parseFloat((item.price as string) || '0') * parseInt((item.quantity as string) || '0'), 0
        );
      }, 0);
      
      const totalSales = productOrders.reduce((sum: number, order: Record<string, unknown>) => {
        const relevantItems = (order.line_items as Record<string, unknown>[])?.filter((item: Record<string, unknown>) =>
          item.product_id === product.id
        ) || [];
        return sum + relevantItems.reduce((itemSum: number, item: Record<string, unknown>) =>
          itemSum + parseInt((item.quantity as string) || '0'), 0
        );
      }, 0);
      
      return {
        id: (product.id as number).toString(),
        title: product.title as string,
        totalSales,
        totalRevenue: productRevenue,
        inventoryLevel: (product.variants as Record<string, unknown>[])?.[0]?.inventory_quantity as number || 0,
      };
    });
    
    // Process customers data
    const customers = customersResponse.customers || [];
    const newCustomers = customers.length;
    
    // Get all customers for returning customer calculation
    const allCustomersResponse = await fetchShopifyData(
      'customers.json?limit=250',
      shop,
      accessToken
    );
    const allCustomers = allCustomersResponse.customers || [];
    const totalCustomers = allCustomers.length;
    const returningCustomers = Math.max(0, totalCustomers - newCustomers);
    
    // Calculate customer lifetime value (simplified)
    const averageLifetimeValue = totalCustomers > 0 ? totalRevenue / totalCustomers : 0;
    
    // Get top locations from orders
    const locationCounts: { [key: string]: number } = {};
    orders.forEach((order: Record<string, unknown>) => {
      const shippingAddress = order.shipping_address as Record<string, unknown> | undefined;
      const billingAddress = order.billing_address as Record<string, unknown> | undefined;
      const country = (shippingAddress?.country as string) || (billingAddress?.country as string) || 'Unknown';
      locationCounts[country] = (locationCounts[country] || 0) + 1;
    });
    
    const topLocations = Object.entries(locationCounts)
      .map(([country, count]) => ({ country, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    
    const analyticsData = {
      sales: {
        totalRevenue,
        totalOrders,
        averageOrderValue,
        conversionRate: 0, // Would need additional data to calculate properly
        period: `${startDate} to ${endDate}`,
      },
      products: productMetrics,
      customers: {
        totalCustomers,
        newCustomers,
        returningCustomers,
        averageLifetimeValue,
        topLocations,
      },
      dateRange: {
        start: dateRange.start,
        end: dateRange.end,
      },
    };
    
    return NextResponse.json(analyticsData);
    
  } catch (error) {
    console.error('Analytics API error:', error);

    // Provide detailed error information
    let errorMessage = 'Failed to fetch analytics data';
    let statusCode = 500;

    if (error instanceof Error) {
      errorMessage = error.message;

      // Determine appropriate status code based on error
      if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        statusCode = 401;
      } else if (error.message.includes('403') || error.message.includes('Forbidden')) {
        statusCode = 403;
      } else if (error.message.includes('404') || error.message.includes('Not Found')) {
        statusCode = 404;
      } else if (error.message.includes('429') || error.message.includes('rate limit')) {
        statusCode = 429;
      }
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: statusCode }
    );
  }
}