import { prisma } from './database'
import { redis } from './redis'
import { startOfDay, subDays, format } from 'date-fns'

// AC-2B-1: Traffic quality scoring interface (0-100 scale)
export interface TrafficQualityScore {
  source: string;
  score: number; // 0-100
  factors: {
    conversionRate: number;
    bounceRate: number;
    timeOnSite: number;
    pagesPerSession: number;
    returnVisitorRate: number;
  };
  trend: 'improving' | 'stable' | 'declining';
  recommendation: string;
  lastUpdated: Date;
}

export interface TrafficMetrics {
  source: string;
  visitors: number;
  conversions: number;
  conversionRate: number;
  bounceRate: number;
  avgSessionDuration: number; // seconds
  avgPagesPerSession: number;
  returnVisitors: number;
  returnVisitorRate: number;
  totalRevenue: number;
  period: {
    start: Date;
    end: Date;
  };
}

// AC-2B-2: Quality scoring algorithm considers multiple factors
export function calculateTrafficQualityScore(metrics: TrafficMetrics): TrafficQualityScore {
  const weights = {
    conversion: 0.4,    // Most important - actual business results
    engagement: 0.25,   // Time, pages, bounce rate
    loyalty: 0.2,       // Return visitors
    volume: 0.15        // Traffic volume (least important for quality)
  };

  // Conversion score (0-100)
  const conversionScore = Math.min(metrics.conversionRate * 1000, 100);
  
  // Engagement score (0-100)
  const engagementScore = calculateEngagementScore(metrics);
  
  // Loyalty score (0-100)
  const loyaltyScore = metrics.returnVisitorRate * 100;
  
  // Volume score (0-100) - logarithmic scale
  const volumeScore = Math.min(Math.log10(metrics.visitors + 1) * 20, 100);

  const totalScore = Math.round(
    conversionScore * weights.conversion +
    engagementScore * weights.engagement +
    loyaltyScore * weights.loyalty +
    volumeScore * weights.volume
  );

  return {
    source: metrics.source,
    score: Math.max(0, Math.min(100, totalScore)),
    factors: {
      conversionRate: metrics.conversionRate,
      bounceRate: metrics.bounceRate,
      timeOnSite: metrics.avgSessionDuration,
      pagesPerSession: metrics.avgPagesPerSession,
      returnVisitorRate: metrics.returnVisitorRate,
    },
    trend: 'stable', // Will be calculated by comparing historical data
    recommendation: generateRecommendation(totalScore, metrics),
    lastUpdated: new Date(),
  };
}

function calculateEngagementScore(metrics: TrafficMetrics): number {
  // Engagement factors (normalized to 0-100)
  const bounceScore = Math.max(0, (1 - metrics.bounceRate) * 100); // Lower bounce = higher score
  const timeScore = Math.min(metrics.avgSessionDuration / 180 * 100, 100); // 3 min = 100 score
  const pagesScore = Math.min(metrics.avgPagesPerSession / 5 * 100, 100); // 5 pages = 100 score

  // Weighted average of engagement factors
  return (bounceScore * 0.4 + timeScore * 0.3 + pagesScore * 0.3);
}

function generateRecommendation(score: number, metrics: TrafficMetrics): string {
  if (score >= 80) {
    return `Excellent quality traffic source. Continue investing in ${metrics.source}.`;
  } else if (score >= 60) {
    return `Good traffic quality. Consider optimizing landing pages for ${metrics.source} visitors.`;
  } else if (score >= 40) {
    return `Average quality. Analyze ${metrics.source} campaigns for improvement opportunities.`;
  } else if (score >= 20) {
    return `Below average quality. Review ${metrics.source} targeting and landing page relevance.`;
  } else {
    return `Poor quality traffic. Consider pausing or restructuring ${metrics.source} campaigns.`;
  }
}

// AC-2B-3: Historical quality trends identify improving/declining sources
export async function calculateQualityTrend(
  storeId: string, 
  source: string, 
  currentScore: number
): Promise<'improving' | 'stable' | 'declining'> {
  const previousPeriodScore = await getPreviousPeriodQualityScore(storeId, source);
  
  if (!previousPeriodScore) return 'stable';
  
  const scoreDifference = currentScore - previousPeriodScore;
  
  if (scoreDifference > 5) return 'improving';
  if (scoreDifference < -5) return 'declining';
  return 'stable';
}

async function getPreviousPeriodQualityScore(storeId: string, source: string): Promise<number | null> {
  const cacheKey = `quality_score:${storeId}:${source}:previous`;
  const cached = await redis.get(cacheKey);
  
  if (cached) {
    return parseFloat(cached);
  }
  
  // Calculate previous period (30 days ago)
  const end = subDays(new Date(), 30);
  const start = subDays(end, 30);
  
  const metrics = await getTrafficMetrics(storeId, source, start, end);
  if (!metrics) return null;
  
  const qualityScore = calculateTrafficQualityScore(metrics);
  
  // Cache for 24 hours
  await redis.setex(cacheKey, 86400, qualityScore.score.toString());
  
  return qualityScore.score;
}

// Get traffic metrics for a specific source and time period
export async function getTrafficMetrics(
  storeId: string, 
  source: string, 
  start: Date, 
  end: Date
): Promise<TrafficMetrics | null> {
  
  // Get visitor data from customer touchpoints
  const touchpointData = await prisma.customerTouchpoint.findMany({
    where: {
      storeId,
      utmSource: source,
      timestamp: { gte: start, lte: end },
    },
    select: {
      sessionId: true,
      touchpointType: true,
      customerId: true,
      timestamp: true,
    },
  });

  if (touchpointData.length === 0) return null;

  // Get conversion data
  const conversions = await prisma.order.count({
    where: {
      storeId,
      utmSource: source,
      createdAt: { gte: start, lte: end },
      financialStatus: 'paid',
    },
  });

  const revenue = await prisma.order.aggregate({
    where: {
      storeId,
      utmSource: source,
      createdAt: { gte: start, lte: end },
      financialStatus: 'paid',
    },
    _sum: { totalPrice: true },
  });

  // Calculate session-level metrics
  const sessionMetrics = calculateSessionMetrics(touchpointData);
  
  return {
    source,
    visitors: sessionMetrics.uniqueVisitors,
    conversions,
    conversionRate: sessionMetrics.uniqueVisitors > 0 ? conversions / sessionMetrics.uniqueVisitors : 0,
    bounceRate: sessionMetrics.bounceRate,
    avgSessionDuration: sessionMetrics.avgSessionDuration,
    avgPagesPerSession: sessionMetrics.avgPagesPerSession,
    returnVisitors: sessionMetrics.returnVisitors,
    returnVisitorRate: sessionMetrics.uniqueVisitors > 0 ? sessionMetrics.returnVisitors / sessionMetrics.uniqueVisitors : 0,
    totalRevenue: Number(revenue._sum.totalPrice || 0),
    period: { start, end },
  };
}

function calculateSessionMetrics(touchpoints: any[]) {
  const sessions = new Map<string, any>();
  const customerSessions = new Map<string, Set<string>>();

  // Group touchpoints by session
  for (const touchpoint of touchpoints) {
    const sessionId = touchpoint.sessionId;
    
    if (!sessions.has(sessionId)) {
      sessions.set(sessionId, {
        sessionId,
        customerId: touchpoint.customerId,
        pageViews: 0,
        startTime: touchpoint.timestamp,
        endTime: touchpoint.timestamp,
        touchpoints: [],
      });
    }

    const session = sessions.get(sessionId);
    session.pageViews++;
    session.touchpoints.push(touchpoint);
    
    if (touchpoint.timestamp < session.startTime) {
      session.startTime = touchpoint.timestamp;
    }
    if (touchpoint.timestamp > session.endTime) {
      session.endTime = touchpoint.timestamp;
    }

    // Track customer sessions for return visitor calculation
    if (touchpoint.customerId) {
      if (!customerSessions.has(touchpoint.customerId)) {
        customerSessions.set(touchpoint.customerId, new Set());
      }
      customerSessions.get(touchpoint.customerId)!.add(sessionId);
    }
  }

  const sessionArray = Array.from(sessions.values());
  
  // Calculate metrics
  const totalSessions = sessionArray.length;
  const bouncedSessions = sessionArray.filter((s: any) => s.pageViews === 1).length;
  const totalSessionDuration = sessionArray.reduce((sum: any, session: any) => {
    return sum + (session.endTime.getTime() - session.startTime.getTime()) / 1000;
  }, 0);
  const totalPageViews = sessionArray.reduce((sum: any, session: any) => sum + session.pageViews, 0);
  
  // Count return visitors (customers with multiple sessions)
  const returnVisitors = Array.from(customerSessions.values())
    .filter((sessions: any) => sessions.size > 1).length;

  return {
    uniqueVisitors: totalSessions,
    bounceRate: totalSessions > 0 ? bouncedSessions / totalSessions : 0,
    avgSessionDuration: totalSessions > 0 ? totalSessionDuration / totalSessions : 0,
    avgPagesPerSession: totalSessions > 0 ? totalPageViews / totalSessions : 0,
    returnVisitors,
  };
}

// AC-2B-4: Quality scores update in real-time as new visitor data arrives
export async function updateRealTimeQualityScores(storeId: string) {
  const sources = await getActiveTrafficSources(storeId);
  const now = new Date();
  const thirtyDaysAgo = subDays(now, 30);

  for (const source of sources) {
    try {
      const metrics = await getTrafficMetrics(storeId, source, thirtyDaysAgo, now);
      
      if (metrics) {
        const qualityScore = calculateTrafficQualityScore(metrics);
        qualityScore.trend = await calculateQualityTrend(storeId, source, qualityScore.score);
        
        // Cache the updated score
        const cacheKey = `quality_score:${storeId}:${source}:current`;
        await redis.setex(cacheKey, 3600, JSON.stringify(qualityScore)); // Cache for 1 hour
        
        console.log(`Updated quality score for ${source}: ${qualityScore.score}`);
      }
    } catch (error) {
      console.error(`Failed to update quality score for ${source}:`, error);
    }
  }
}

async function getActiveTrafficSources(storeId: string): Promise<string[]> {
  const result = await prisma.customerTouchpoint.findMany({
    where: {
      storeId,
      timestamp: { gte: subDays(new Date(), 7) }, // Active in last 7 days
      utmSource: { not: null },
    },
    select: { utmSource: true },
    distinct: ['utmSource'],
  });

  return result.map((r: any) => r.utmSource!).filter(Boolean);
}

// AC-2B-5: Get quality scores for dashboard display
export async function getTrafficQualityScores(storeId: string): Promise<TrafficQualityScore[]> {
  const sources = await getActiveTrafficSources(storeId);
  const scores: TrafficQualityScore[] = [];

  for (const source of sources) {
    const cacheKey = `quality_score:${storeId}:${source}:current`;
    const cached = await redis.get(cacheKey);

    if (cached) {
      try {
        scores.push(JSON.parse(cached));
        continue;
      } catch (error) {
        console.error(`Failed to parse cached score for ${source}:`, error);
      }
    }

    // Calculate fresh score if not cached
    const now = new Date();
    const thirtyDaysAgo = subDays(now, 30);
    const metrics = await getTrafficMetrics(storeId, source, thirtyDaysAgo, now);

    if (metrics) {
      const qualityScore = calculateTrafficQualityScore(metrics);
      qualityScore.trend = await calculateQualityTrend(storeId, source, qualityScore.score);
      
      // Cache the score
      await redis.setex(cacheKey, 3600, JSON.stringify(qualityScore));
      scores.push(qualityScore);
    }
  }

  return scores.sort((a: any, b: any) => b.score - a.score); // Sort by score descending
}