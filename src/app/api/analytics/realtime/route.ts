import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/database'
import { redis } from '@/lib/redis'

// AC-2A-11: Real-time data endpoints
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    const type = searchParams.get('type') || 'visitors'

    if (!storeId) {
      return NextResponse.json({ error: 'storeId is required' }, { status: 400 })
    }

    let data
    switch (type) {
      case 'visitors':
        data = await getRealTimeVisitors(storeId)
        break
      case 'sales':
        data = await getRealTimeSales(storeId)
        break
      case 'events':
        data = await getRealTimeEvents(storeId)
        break
      default:
        data = await getRealTimeOverview(storeId)
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error('Real-time analytics API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

async function getRealTimeVisitors(storeId: string) {
  const now = new Date()
  const fifteenMinutesAgo = new Date(now.getTime() - 15 * 60 * 1000)

  // Get active sessions (page views in last 15 minutes)
  const activeSessions = await prisma.customerTouchpoint.findMany({
    where: {
      storeId,
      touchpointType: 'page_view',
      timestamp: { gte: fifteenMinutesAgo },
    },
    select: {
      sessionId: true,
      timestamp: true,
      utmSource: true,
      utmMedium: true,
    },
    distinct: ['sessionId'],
  })

  // Group by traffic source
  const sourceBreakdown = activeSessions.reduce((acc: Record<string, number>, session: any) => {
    const source = session.utmSource || 'direct'
    acc[source] = (acc[source] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return {
    activeVisitors: activeSessions.length,
    sourceBreakdown,
    timestamp: now.toISOString(),
  }
}

async function getRealTimeSales(storeId: string) {
  const now = new Date()
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)

  const recentOrders = await prisma.order.findMany({
    where: {
      storeId,
      createdAt: { gte: oneHourAgo },
      financialStatus: 'paid',
    },
    include: {
      orderItems: {
        include: {
          product: {
            select: { name: true },
          },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  })

  const totalSales = recentOrders.reduce((sum: number, order: any) => sum + Number(order.totalPrice), 0)

  return {
    recentOrders: recentOrders.map((order: any) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      totalPrice: order.totalPrice,
      createdAt: order.createdAt,
      itemCount: order.orderItems.length,
      topProduct: order.orderItems[0]?.product?.name,
    })),
    totalSales,
    orderCount: recentOrders.length,
    timestamp: now.toISOString(),
  }
}

async function getRealTimeEvents(storeId: string) {
  const now = new Date()
  const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000)

  const recentEvents = await prisma.event.findMany({
    where: {
      storeId,
      createdAt: { gte: fiveMinutesAgo },
    },
    select: {
      eventType: true,
      createdAt: true,
      productId: true,
      customerId: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  // Group events by type
  const eventCounts = recentEvents.reduce((acc: Record<string, number>, event: any) => {
    acc[event.eventType] = (acc[event.eventType] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return {
    recentEvents: recentEvents.slice(0, 10),
    eventCounts,
    totalEvents: recentEvents.length,
    timestamp: now.toISOString(),
  }
}

async function getRealTimeOverview(storeId: string) {
  const [visitors, sales, events] = await Promise.all([
    getRealTimeVisitors(storeId),
    getRealTimeSales(storeId),
    getRealTimeEvents(storeId),
  ])

  return {
    visitors,
    sales,
    events,
    timestamp: new Date().toISOString(),
  }
}

// POST endpoint for tracking events
export async function POST(request: NextRequest) {
  try {
    const { storeId, eventType, eventData, sessionId, customerId, productId } = await request.json()

    if (!storeId || !eventType) {
      return NextResponse.json({ error: 'storeId and eventType are required' }, { status: 400 })
    }

    // Create event record
    const event = await prisma.event.create({
      data: {
        storeId,
        eventType,
        eventData,
        sessionId,
        customerId,
        productId,
        source: 'frontend',
      },
    })

    // For real-time events, also create touchpoint if it's a user interaction
    if (['page_view', 'add_to_cart', 'email_signup'].includes(eventType) && sessionId) {
      await prisma.customerTouchpoint.create({
        data: {
          storeId,
          customerId,
          sessionId,
          touchpointType: eventType,
          touchpointData: eventData,
          utmSource: eventData?.utm_source,
          utmMedium: eventData?.utm_medium,
          utmCampaign: eventData?.utm_campaign,
          referrer: eventData?.referrer,
          userAgent: eventData?.userAgent,
        },
      })
    }

    // Invalidate real-time cache
    await redis.del(`realtime_${storeId}_*`)

    return NextResponse.json({ success: true, eventId: event.id })
  } catch (error) {
    console.error('Event tracking error:', error)
    return NextResponse.json({ error: 'Failed to track event' }, { status: 500 })
  }
}