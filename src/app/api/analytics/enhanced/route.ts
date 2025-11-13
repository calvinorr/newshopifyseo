import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/database'
import { redis } from '@/lib/redis'
import { startOfDay, endOfDay, subDays } from 'date-fns'

// AC-2A-16: RESTful API provides access to all analytical data
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const metric = searchParams.get('metric')

    if (!storeId) {
      return NextResponse.json({ error: 'storeId is required' }, { status: 400 })
    }

    // Validate store access
    const store = await prisma.store.findUnique({
      where: { id: storeId },
    })

    if (!store) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    const start = startDate ? new Date(startDate) : subDays(new Date(), 30)
    const end = endDate ? new Date(endDate) : new Date()

    // Check cache first for performance (AC-2A-8: <2 seconds)
    const cacheKey = `analytics_${storeId}_${metric}_${start.toISOString()}_${end.toISOString()}`
    const cachedData = await redis.get(cacheKey)
    
    if (cachedData) {
      return NextResponse.json(JSON.parse(cachedData))
    }

    let data
    switch (metric) {
      case 'overview':
        data = await getOverviewMetrics(storeId, start, end)
        break
      case 'products':
        data = await getProductMetrics(storeId, start, end)
        break
      case 'customers':
        data = await getCustomerMetrics(storeId, start, end)
        break
      case 'channels':
        data = await getChannelMetrics(storeId, start, end)
        break
      case 'funnels':
        data = await getFunnelMetrics(storeId, start, end)
        break
      default:
        data = await getOverviewMetrics(storeId, start, end)
    }

    // Cache for 5 minutes
    await redis.setex(cacheKey, 300, JSON.stringify(data))

    return NextResponse.json(data)
  } catch (error) {
    console.error('Enhanced analytics API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

async function getOverviewMetrics(storeId: string, start: Date, end: Date) {
  const [orders, revenue, customers, events] = await Promise.all([
    prisma.order.count({
      where: {
        storeId,
        createdAt: { gte: start, lte: end },
        financialStatus: 'paid',
      },
    }),
    prisma.order.aggregate({
      where: {
        storeId,
        createdAt: { gte: start, lte: end },
        financialStatus: 'paid',
      },
      _sum: { totalPrice: true },
    }),
    prisma.customer.count({
      where: {
        storeId,
        createdAt: { gte: start, lte: end },
      },
    }),
    prisma.event.count({
      where: {
        storeId,
        createdAt: { gte: start, lte: end },
        eventType: 'page_view',
      },
    }),
  ])

  // Calculate period-over-period changes
  const previousPeriod = {
    start: subDays(start, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))),
    end: start,
  }

  const previousRevenue = await prisma.order.aggregate({
    where: {
      storeId,
      createdAt: { gte: previousPeriod.start, lte: previousPeriod.end },
      financialStatus: 'paid',
    },
    _sum: { totalPrice: true },
  })

  const revenueChange = previousRevenue._sum.totalPrice 
    ? ((Number(revenue._sum.totalPrice || 0) - Number(previousRevenue._sum.totalPrice)) / Number(previousRevenue._sum.totalPrice) * 100)
    : 0

  return {
    overview: {
      totalOrders: orders,
      totalRevenue: revenue._sum.totalPrice || 0,
      newCustomers: customers,
      pageViews: events,
      revenueChange,
    },
    period: {
      start: start.toISOString(),
      end: end.toISOString(),
    },
  }
}

async function getProductMetrics(storeId: string, start: Date, end: Date) {
  const productPerformance = await prisma.productPerformance.findMany({
    where: {
      storeId,
      date: { gte: startOfDay(start), lte: startOfDay(end) },
    },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          handle: true,
          price: true,
          imageUrl: true,
        },
      },
    },
    orderBy: { revenue: 'desc' },
    take: 50,
  })

  // Aggregate metrics by product
  const productMap = new Map()
  
  for (const perf of productPerformance) {
    const productId = perf.productId
    
    if (!productMap.has(productId)) {
      productMap.set(productId, {
        product: perf.product,
        totalPageViews: 0,
        totalAddToCart: 0,
        totalPurchases: 0,
        totalRevenue: 0,
        conversionRate: 0,
      })
    }
    
    const product = productMap.get(productId)
    product.totalPageViews += perf.pageViews
    product.totalAddToCart += perf.addToCart
    product.totalPurchases += perf.purchases
    product.totalRevenue += Number(perf.revenue)
  }

  // Calculate conversion rates
  const products = Array.from(productMap.values()).map((product: any) => ({
    ...product,
    conversionRate: product.totalPageViews > 0
      ? (product.totalPurchases / product.totalPageViews * 100).toFixed(2)
      : '0.00',
  }))

  return {
    products: products.sort((a: any, b: any) => b.totalRevenue - a.totalRevenue),
    totalProducts: products.length,
  }
}

async function getCustomerMetrics(storeId: string, start: Date, end: Date) {
  const [newCustomers, returningCustomers, customerTouchpoints] = await Promise.all([
    prisma.customer.findMany({
      where: {
        storeId,
        createdAt: { gte: start, lte: end },
      },
      select: {
        id: true,
        email: true,
        totalSpent: true,
        ordersCount: true,
        createdAt: true,
      },
    }),
    prisma.order.findMany({
      where: {
        storeId,
        createdAt: { gte: start, lte: end },
        customer: {
          createdAt: { lt: start },
        },
      },
      select: {
        customerId: true,
        totalPrice: true,
      },
    }),
    prisma.customerTouchpoint.groupBy({
      by: ['touchpointType'],
      where: {
        storeId,
        timestamp: { gte: start, lte: end },
      },
      _count: { id: true },
    }),
  ])

  const avgOrderValue = newCustomers.length > 0
    ? newCustomers.reduce((sum: number, customer: any) => sum + Number(customer.totalSpent), 0) / newCustomers.length
    : 0

  return {
    newCustomers: newCustomers.length,
    returningCustomers: new Set(returningCustomers.map((o: any) => o.customerId)).size,
    avgOrderValue,
    touchpoints: customerTouchpoints,
    topCustomers: newCustomers
      .sort((a: any, b: any) => Number(b.totalSpent) - Number(a.totalSpent))
      .slice(0, 10),
  }
}

async function getChannelMetrics(storeId: string, start: Date, end: Date) {
  const channelData = await prisma.order.groupBy({
    by: ['utmSource', 'utmMedium'],
    where: {
      storeId,
      createdAt: { gte: start, lte: end },
      financialStatus: 'paid',
    },
    _count: { id: true },
    _sum: { totalPrice: true },
  })

  const channels = channelData.map((channel: any) => ({
    source: channel.utmSource || 'direct',
    medium: channel.utmMedium || 'none',
    orders: channel._count.id,
    revenue: Number(channel._sum.totalPrice || 0),
  }))

  return {
    channels: channels.sort((a: any, b: any) => b.revenue - a.revenue),
    totalChannels: channels.length,
  }
}

async function getFunnelMetrics(storeId: string, start: Date, end: Date) {
  // Basic funnel: Page Views -> Add to Cart -> Purchase
  const [pageViews, addToCarts, purchases] = await Promise.all([
    prisma.event.count({
      where: {
        storeId,
        createdAt: { gte: start, lte: end },
        eventType: 'page_view',
      },
    }),
    prisma.event.count({
      where: {
        storeId,
        createdAt: { gte: start, lte: end },
        eventType: 'add_to_cart',
      },
    }),
    prisma.order.count({
      where: {
        storeId,
        createdAt: { gte: start, lte: end },
        financialStatus: 'paid',
      },
    }),
  ])

  const viewToCartRate = pageViews > 0 ? (addToCarts / pageViews * 100).toFixed(2) : '0.00'
  const cartToPurchaseRate = addToCarts > 0 ? (purchases / addToCarts * 100).toFixed(2) : '0.00'
  const overallConversionRate = pageViews > 0 ? (purchases / pageViews * 100).toFixed(2) : '0.00'

  return {
    funnel: [
      { stage: 'Page Views', count: pageViews, rate: '100.00' },
      { stage: 'Add to Cart', count: addToCarts, rate: viewToCartRate },
      { stage: 'Purchase', count: purchases, rate: cartToPurchaseRate },
    ],
    overallConversionRate,
  }
}