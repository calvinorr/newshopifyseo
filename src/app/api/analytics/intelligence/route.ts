import { NextRequest, NextResponse } from 'next/server'
import { getTrafficQualityScores } from '@/lib/traffic-quality'
import { analyzeConversionFunnel } from '@/lib/funnel-intelligence'
import { getCachedCartAbandonmentAnalysis } from '@/lib/cart-abandonment'
import { checkPerformanceAlerts, getRecentAlerts } from '@/lib/alert-system'
import { subDays } from 'date-fns'

// Unified intelligence dashboard API
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    const module = searchParams.get('module') || 'overview'

    if (!storeId) {
      return NextResponse.json({ error: 'storeId is required' }, { status: 400 })
    }

    const endDate = new Date()
    const startDate = subDays(endDate, 30)

    switch (module) {
      case 'traffic-quality':
        const qualityScores = await getTrafficQualityScores(storeId)
        return NextResponse.json({ qualityScores })

      case 'conversion-funnels':
        const funnelAnalysis = await analyzeConversionFunnel(storeId, startDate, endDate)
        return NextResponse.json({ funnelAnalysis })

      case 'cart-abandonment':
        const abandonmentAnalysis = await getCachedCartAbandonmentAnalysis(storeId)
        return NextResponse.json({ abandonmentAnalysis })

      case 'alerts':
        const [recentAlerts, newAlerts] = await Promise.all([
          getRecentAlerts(storeId),
          checkPerformanceAlerts(storeId)
        ])
        return NextResponse.json({ recentAlerts, newAlerts })

      case 'overview':
      default:
        // Get overview of all intelligence features
        const [quality, funnel, abandonment, alerts] = await Promise.all([
          getTrafficQualityScores(storeId),
          analyzeConversionFunnel(storeId, startDate, endDate),
          getCachedCartAbandonmentAnalysis(storeId),
          getRecentAlerts(storeId, 5)
        ])

        const overview = {
          trafficQuality: {
            averageScore: quality.reduce((sum: any, s: any) => sum + s.score, 0) / quality.length || 0,
            topSource: quality[0] || null,
            needsAttention: quality.filter((s: any) => s.score < 40).length,
            improving: quality.filter((s: any) => s.trend === 'improving').length,
          },
          conversionFunnel: {
            overallRate: (funnel.overallConversionRate * 100).toFixed(2),
            totalEntrants: funnel.totalEntrants,
            completions: funnel.completions,
            bottlenecks: funnel.bottlenecks.length,
            criticalBottlenecks: funnel.bottlenecks.filter((b: any) => b.severity === 'critical').length,
          },
          cartAbandonment: abandonment ? {
            rate: (abandonment.summary.abandonmentRate * 100).toFixed(1),
            potentialRevenue: abandonment.summary.potentialRevenue.toFixed(2),
            recoverableRevenue: abandonment.summary.recoverableRevenue.toFixed(2),
            topReason: abandonment.abandonmentReasons[0]?.reason || 'unknown',
          } : null,
          alerts: {
            total: alerts.length,
            critical: alerts.filter((a: any) => a.severity === 'critical').length,
            unacknowledged: alerts.filter((a: any) => !a.acknowledged).length,
            recentAlerts: alerts.slice(0, 3),
          }
        }

        return NextResponse.json({ overview, lastUpdated: new Date().toISOString() })
    }
  } catch (error) {
    console.error('Intelligence API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}