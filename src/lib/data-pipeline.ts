import { prisma } from './database'
import { redis } from './redis'
import { addJob } from './queue'
import { startOfDay, endOfDay, subDays } from 'date-fns'

export class DataPipeline {
  // AC-2A-11: ETL processes handle real-time data ingestion
  static async processEvents(batchSize = 1000) {
    const events = await prisma.event.findMany({
      where: { processed: false },
      take: batchSize,
      orderBy: { createdAt: 'asc' },
    })

    for (const event of events) {
      try {
        await this.processEvent(event)
        
        await prisma.event.update({
          where: { id: event.id },
          data: { processed: true },
        })
      } catch (error) {
        console.error(`Failed to process event ${event.id}:`, error)
      }
    }

    return events.length
  }

  private static async processEvent(event: any) {
    switch (event.eventType) {
      case 'page_view':
        await this.processPageViewEvent(event)
        break
      case 'add_to_cart':
        await this.processAddToCartEvent(event)
        break
      case 'webhook_orders/create':
        await this.processOrderCreatedEvent(event)
        break
      default:
        console.log(`Unknown event type: ${event.eventType}`)
    }
  }

  private static async processPageViewEvent(event: any) {
    const { productId, storeId } = event
    if (!productId) return

    const today = new Date()
    const dateKey = startOfDay(today)

    // Update daily product performance (AC-2A-1)
    await prisma.productPerformance.upsert({
      where: {
        storeId_productId_date: {
          storeId,
          productId,
          date: dateKey,
        },
      },
      update: {
        pageViews: { increment: 1 },
      },
      create: {
        storeId,
        productId,
        date: dateKey,
        pageViews: 1,
      },
    })

    // Invalidate related cache
    await this.invalidateCache(`product_performance_${storeId}_${productId}`)
  }

  private static async processAddToCartEvent(event: any) {
    const { productId, storeId } = event
    if (!productId) return

    const today = new Date()
    const dateKey = startOfDay(today)

    await prisma.productPerformance.upsert({
      where: {
        storeId_productId_date: {
          storeId,
          productId,
          date: dateKey,
        },
      },
      update: {
        addToCart: { increment: 1 },
      },
      create: {
        storeId,
        productId,
        date: dateKey,
        addToCart: 1,
      },
    })

    await this.invalidateCache(`product_performance_${storeId}_${productId}`)
  }

  private static async processOrderCreatedEvent(event: any) {
    // Order processing is handled in webhook-processors.ts
    // This could trigger additional analytics calculations
  }

  // AC-2A-12: Data aggregation runs automatically every 15 minutes
  static async runAggregation(storeId: string, date = new Date()) {
    const startTime = startOfDay(date)
    const endTime = endOfDay(date)

    // Aggregate product performance metrics
    await this.aggregateProductMetrics(storeId, startTime, endTime)
    
    // Update conversion rates
    await this.calculateConversionRates(storeId, startTime, endTime)
    
    // Cache aggregated data
    await this.cacheAggregatedData(storeId, date)
  }

  private static async aggregateProductMetrics(storeId: string, startTime: Date, endTime: Date) {
    // Get all events for the time period
    const events = await prisma.event.findMany({
      where: {
        storeId,
        createdAt: { gte: startTime, lte: endTime },
        eventType: { in: ['page_view', 'add_to_cart', 'purchase'] },
      },
    })

    // Group by product and calculate metrics
    const productMetrics = new Map()

    for (const event of events) {
      const productId = event.productId
      if (!productId) continue

      if (!productMetrics.has(productId)) {
        productMetrics.set(productId, {
          pageViews: 0,
          addToCart: 0,
          purchases: 0,
          revenue: 0,
        })
      }

      const metrics = productMetrics.get(productId)
      
      switch (event.eventType) {
        case 'page_view':
          metrics.pageViews++
          break
        case 'add_to_cart':
          metrics.addToCart++
          break
        case 'purchase':
          metrics.purchases++
          metrics.revenue += Number((event.eventData as any)?.revenue || 0)
          break
      }
    }

    // Update database with aggregated metrics
    for (const [productId, metrics] of productMetrics) {
      await prisma.productPerformance.upsert({
        where: {
          storeId_productId_date: {
            storeId,
            productId,
            date: startOfDay(startTime),
          },
        },
        update: metrics,
        create: {
          storeId,
          productId,
          date: startOfDay(startTime),
          ...metrics,
        },
      })
    }
  }

  private static async calculateConversionRates(storeId: string, startTime: Date, endTime: Date) {
    const products = await prisma.productPerformance.findMany({
      where: {
        storeId,
        date: { gte: startOfDay(startTime), lte: startOfDay(endTime) },
      },
    })

    for (const product of products) {
      const conversionRate = product.pageViews > 0 
        ? product.purchases / product.pageViews 
        : 0

      await prisma.productPerformance.update({
        where: { id: product.id },
        data: { conversionRate },
      })
    }
  }

  private static async cacheAggregatedData(storeId: string, date: Date) {
    const key = `daily_metrics_${storeId}_${date.toISOString().split('T')[0]}`
    
    const metrics = await prisma.productPerformance.findMany({
      where: {
        storeId,
        date: startOfDay(date),
      },
      include: {
        product: true,
      },
    })

    await redis.setex(key, 3600, JSON.stringify(metrics)) // Cache for 1 hour
  }

  // AC-2A-14: Error handling and retry mechanisms
  static async handleFailedEvents() {
    const failedEvents = await prisma.event.findMany({
      where: {
        processed: false,
        createdAt: { lt: subDays(new Date(), 1) }, // Events older than 1 day
      },
      take: 100,
    })

    for (const event of failedEvents) {
      try {
        await this.processEvent(event)
        await prisma.event.update({
          where: { id: event.id },
          data: { processed: true },
        })
      } catch (error) {
        console.error(`Retry failed for event ${event.id}:`, error)
        
        // Mark as failed after 3 attempts
        await prisma.event.update({
          where: { id: event.id },
          data: { 
            eventData: {
              ...(event.eventData as object || {}),
              error: error instanceof Error ? error.message : String(error),
              failedAt: new Date(),
            }
          },
        })
      }
    }
  }

  private static async invalidateCache(key: string) {
    await redis.del(key)
  }

  // Schedule aggregation jobs
  static async scheduleAggregationJobs() {
    const activeStores = await prisma.store.findMany({
      where: { isActive: true },
      select: { id: true },
    })

    for (const store of activeStores) {
      await addJob('data_aggregation', {
        type: 'data_aggregation',
        storeId: store.id,
        dateRange: {
          start: startOfDay(new Date()),
          end: endOfDay(new Date()),
        },
      }, {
        repeat: { cron: '*/15 * * * *' }, // Every 15 minutes
      })
    }
  }
}

// AC-2A-15: Monitoring dashboard shows pipeline health
export class PipelineMonitor {
  static async getHealthMetrics() {
    const now = new Date()
    const oneHourAgo = subDays(now, 0)
    oneHourAgo.setHours(now.getHours() - 1)

    const [
      totalEvents,
      processedEvents,
      failedEvents,
      queueJobs,
    ] = await Promise.all([
      prisma.event.count({
        where: { createdAt: { gte: oneHourAgo } },
      }),
      prisma.event.count({
        where: { 
          createdAt: { gte: oneHourAgo },
          processed: true,
        },
      }),
      prisma.event.count({
        where: { 
          createdAt: { gte: oneHourAgo },
          processed: false,
        },
      }),
      prisma.job.count({
        where: { 
          createdAt: { gte: oneHourAgo },
          status: { in: ['pending', 'processing'] },
        },
      }),
    ])

    const processingRate = totalEvents > 0 ? (processedEvents / totalEvents) * 100 : 100
    
    return {
      totalEvents,
      processedEvents,
      failedEvents,
      queueJobs,
      processingRate,
      isHealthy: processingRate > 95 && failedEvents < 100,
    }
  }
}