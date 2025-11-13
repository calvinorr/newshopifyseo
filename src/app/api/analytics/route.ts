import { NextRequest, NextResponse } from 'next/server';
import { fetchShopifyData, ChannelMetrics, ChannelKey, ExtendedAnalyticsData } from '@/lib/shopify';
import { classifyOrderChannel } from '@/lib/channel-attribution';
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
      .sort((a: any, b: any) => b.count - a.count)
      .slice(0, 5);
    
    // Process channel attribution for each order
    const channelAggregation = new Map<ChannelKey, {
      orders: number;
      revenue: number;
      newCustomers: Set<string>;
      returningCustomers: Set<string>;
    }>();

    // Helper function to determine if a customer is new based on order date
    const determineCustomerType = (order: Record<string, unknown>, customerId: string): 'new' | 'returning' => {
      if (!customerId) return 'new'; // Guest checkout = new

      const orderDate = new Date(order.created_at as string);
      
      // Check if customer has previous orders before this one
      const hasEarlierOrders = orders.some((o: Record<string, unknown>) => 
        o.customer && 
        (o.customer as Record<string, unknown>).id === customerId && 
        new Date(o.created_at as string) < orderDate
      );

      return hasEarlierOrders ? 'returning' : 'new';
    };

    // Process each order for channel attribution
    for (const order of orders) {
      try {
        // Classify the channel for this order
        const channel = classifyOrderChannel({
          referring_site: order.referring_site as string | null,
          landing_site: order.landing_site as string | null,
          source_name: order.source_name as string | null,
        });

        // Get or create aggregation data for this channel
        const current = channelAggregation.get(channel) || {
          orders: 0,
          revenue: 0,
          newCustomers: new Set<string>(),
          returningCustomers: new Set<string>(),
        };

        // Update order count and revenue
        current.orders += 1;
        current.revenue += parseFloat((order.total_price as string) || '0');

        // Track customer type if customer data exists
        const customer = order.customer as Record<string, unknown> | undefined;
        if (customer?.id) {
          const customerId = String(customer.id);
          const customerType = determineCustomerType(order, customerId);
          
          if (customerType === 'new') {
            current.newCustomers.add(customerId);
          } else {
            current.returningCustomers.add(customerId);
          }
        }

        channelAggregation.set(channel, current);
      } catch (error) {
        console.warn('Channel classification failed for order:', order.id, error);
        // Continue processing other orders even if one fails
      }
    }

    // Calculate final channel metrics
    const channels: ChannelMetrics[] = Array.from(channelAggregation.entries())
      .map(([channel, data]) => ({
        channel,
        orders: data.orders,
        revenue: data.revenue,
        averageOrderValue: data.orders > 0 ? data.revenue / data.orders : 0,
        newCustomers: data.newCustomers.size,
        returningCustomers: data.returningCustomers.size,
        shareOfRevenue: totalRevenue > 0 ? (data.revenue / totalRevenue) * 100 : 0,
      }))
      .sort((a: any, b: any) => b.revenue - a.revenue); // Sort by revenue (highest first)
    
    const analyticsData: ExtendedAnalyticsData = {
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
      channels,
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