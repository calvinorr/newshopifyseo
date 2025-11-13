import { prisma } from './database'
import { redis } from './redis'
import { addJob } from './queue'
import { subDays, subHours } from 'date-fns'

// AC-2B-11 to 2B-15: Automated alert system
export interface Alert {
  id: string;
  storeId: string;
  type: 'performance' | 'opportunity' | 'problem';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  metric: string;
  currentValue: number;
  previousValue?: number;
  changePercent?: number;
  threshold: number;
  actionItems: string[];
  createdAt: Date;
  acknowledged: boolean;
  resolvedAt?: Date;
}

export interface AlertRule {
  id: string;
  storeId: string;
  metric: string;
  condition: 'greater_than' | 'less_than' | 'percent_change' | 'trend';
  threshold: number;
  timeframe: '1h' | '6h' | '24h' | '7d' | '30d';
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
  lastTriggered?: Date;
  cooldownMinutes: number; // Prevent spam
}

// Default alert rules for all stores
const DEFAULT_ALERT_RULES: Omit<AlertRule, 'id' | 'storeId'>[] = [
  // Performance alerts
  {
    metric: 'conversion_rate',
    condition: 'percent_change',
    threshold: -20, // 20% decrease
    timeframe: '24h',
    severity: 'high',
    enabled: true,
    cooldownMinutes: 360, // 6 hours
  },
  {
    metric: 'traffic',
    condition: 'percent_change',
    threshold: -30, // 30% decrease
    timeframe: '24h',
    severity: 'medium',
    enabled: true,
    cooldownMinutes: 720, // 12 hours
  },
  {
    metric: 'revenue',
    condition: 'percent_change',
    threshold: -25, // 25% decrease
    timeframe: '24h',
    severity: 'critical',
    enabled: true,
    cooldownMinutes: 180, // 3 hours
  },
  
  // Opportunity alerts
  {
    metric: 'traffic',
    condition: 'percent_change',
    threshold: 50, // 50% increase
    timeframe: '6h',
    severity: 'medium',
    enabled: true,
    cooldownMinutes: 720, // 12 hours
  },
  {
    metric: 'conversion_rate',
    condition: 'percent_change',
    threshold: 25, // 25% improvement
    timeframe: '24h',
    severity: 'low',
    enabled: true,
    cooldownMinutes: 1440, // 24 hours
  },
  
  // Problem alerts
  {
    metric: 'cart_abandonment_rate',
    condition: 'greater_than',
    threshold: 80, // 80% abandonment
    timeframe: '24h',
    severity: 'high',
    enabled: true,
    cooldownMinutes: 480, // 8 hours
  },
  {
    metric: 'bounce_rate',
    condition: 'greater_than',
    threshold: 85, // 85% bounce rate
    timeframe: '24h',
    severity: 'medium',
    enabled: true,
    cooldownMinutes: 720, // 12 hours
  },
];

// AC-2B-11: Check for performance alerts (>20% variation)
export async function checkPerformanceAlerts(storeId: string): Promise<Alert[]> {
  const alerts: Alert[] = [];
  const rules = await getActiveAlertRules(storeId);
  
  for (const rule of rules) {
    if (await isInCooldown(rule)) continue;
    
    const alert = await evaluateAlertRule(storeId, rule);
    if (alert) {
      alerts.push(alert);
      await saveAlert(alert);
      await updateRuleCooldown(rule);
    }
  }
  
  return alerts;
}

async function getActiveAlertRules(storeId: string): Promise<AlertRule[]> {
  // For MVP, use default rules. In production, these would be stored in database
  return DEFAULT_ALERT_RULES.map((rule: any) => ({
    ...rule,
    id: `${storeId}_${rule.metric}_${rule.condition}`,
    storeId,
  }));
}

async function isInCooldown(rule: AlertRule): Promise<boolean> {
  if (!rule.lastTriggered) return false;
  
  const cooldownMs = rule.cooldownMinutes * 60 * 1000;
  const timeSinceTriggered = Date.now() - rule.lastTriggered.getTime();
  
  return timeSinceTriggered < cooldownMs;
}

async function evaluateAlertRule(storeId: string, rule: AlertRule): Promise<Alert | null> {
  const currentValue = await getMetricValue(storeId, rule.metric, rule.timeframe);
  
  if (currentValue === null) return null;
  
  let shouldAlert = false;
  let previousValue: number | undefined;
  let changePercent: number | undefined;
  
  switch (rule.condition) {
    case 'greater_than':
      shouldAlert = currentValue > rule.threshold;
      break;
      
    case 'less_than':
      shouldAlert = currentValue < rule.threshold;
      break;
      
    case 'percent_change':
      const prevValue = await getPreviousPeriodValue(storeId, rule.metric, rule.timeframe);
      if (prevValue !== null && prevValue > 0) {
        previousValue = prevValue;
        changePercent = ((currentValue - previousValue) / previousValue) * 100;
        shouldAlert = Math.abs(changePercent) >= Math.abs(rule.threshold) &&
                     (rule.threshold > 0 ? changePercent >= rule.threshold : changePercent <= rule.threshold);
      }
      break;
  }
  
  if (!shouldAlert) return null;
  
  return createAlert(storeId, rule, currentValue, previousValue, changePercent);
}

async function getMetricValue(storeId: string, metric: string, timeframe: string): Promise<number | null> {
  const { startDate, endDate } = getTimeframeDates(timeframe);
  
  switch (metric) {
    case 'conversion_rate':
      return await getConversionRate(storeId, startDate, endDate);
    case 'traffic':
      return await getTrafficCount(storeId, startDate, endDate);
    case 'revenue':
      return await getRevenue(storeId, startDate, endDate);
    case 'cart_abandonment_rate':
      return await getCartAbandonmentRate(storeId, startDate, endDate);
    case 'bounce_rate':
      return await getBounceRate(storeId, startDate, endDate);
    default:
      return null;
  }
}

async function getPreviousPeriodValue(storeId: string, metric: string, timeframe: string): Promise<number | null> {
  const { startDate, endDate } = getTimeframeDates(timeframe, true); // Previous period
  return await getMetricValue(storeId, metric, timeframe);
}

function getTimeframeDates(timeframe: string, previous = false): { startDate: Date; endDate: Date } {
  const now = new Date();
  let start: Date;
  let end: Date;
  
  switch (timeframe) {
    case '1h':
      start = subHours(now, 1);
      end = now;
      break;
    case '6h':
      start = subHours(now, 6);
      end = now;
      break;
    case '24h':
      start = subDays(now, 1);
      end = now;
      break;
    case '7d':
      start = subDays(now, 7);
      end = now;
      break;
    case '30d':
      start = subDays(now, 30);
      end = now;
      break;
    default:
      start = subDays(now, 1);
      end = now;
  }
  
  if (previous) {
    const duration = end.getTime() - start.getTime();
    end = start;
    start = new Date(start.getTime() - duration);
  }
  
  return { startDate: start, endDate: end };
}

async function getConversionRate(storeId: string, start: Date, end: Date): Promise<number> {
  const [orders, touchpoints] = await Promise.all([
    prisma.order.count({
      where: { storeId, createdAt: { gte: start, lte: end }, financialStatus: 'paid' }
    }),
    prisma.customerTouchpoint.count({
      where: { storeId, timestamp: { gte: start, lte: end }, touchpointType: 'page_view' }
    })
  ]);
  
  return touchpoints > 0 ? (orders / touchpoints) * 100 : 0;
}

async function getTrafficCount(storeId: string, start: Date, end: Date): Promise<number> {
  return await prisma.customerTouchpoint.count({
    where: { storeId, timestamp: { gte: start, lte: end }, touchpointType: 'page_view' }
  });
}

async function getRevenue(storeId: string, start: Date, end: Date): Promise<number> {
  const result = await prisma.order.aggregate({
    where: { storeId, createdAt: { gte: start, lte: end }, financialStatus: 'paid' },
    _sum: { totalPrice: true }
  });
  
  return Number(result._sum.totalPrice || 0);
}

async function getCartAbandonmentRate(storeId: string, start: Date, end: Date): Promise<number> {
  const [cartAdds, orders] = await Promise.all([
    prisma.customerTouchpoint.count({
      where: { storeId, timestamp: { gte: start, lte: end }, touchpointType: 'add_to_cart' }
    }),
    prisma.order.count({
      where: { storeId, createdAt: { gte: start, lte: end }, financialStatus: 'paid' }
    })
  ]);
  
  return cartAdds > 0 ? ((cartAdds - orders) / cartAdds) * 100 : 0;
}

async function getBounceRate(storeId: string, start: Date, end: Date): Promise<number> {
  // Simplified bounce rate calculation
  const sessions = await prisma.customerTouchpoint.groupBy({
    by: ['sessionId'],
    where: { storeId, timestamp: { gte: start, lte: end } },
    _count: { id: true }
  });
  
  const totalSessions = sessions.length;
  const bouncedSessions = sessions.filter((s: any) => s._count.id === 1).length;

  return totalSessions > 0 ? (bouncedSessions / totalSessions) * 100 : 0;
}

function createAlert(
  storeId: string, 
  rule: AlertRule, 
  currentValue: number, 
  previousValue?: number, 
  changePercent?: number
): Alert {
  const alertId = `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  let title = '';
  let message = '';
  let actionItems: string[] = [];
  
  // Generate alert content based on metric and type
  switch (rule.metric) {
    case 'conversion_rate':
      if (changePercent && changePercent < -20) {
        title = 'Conversion Rate Drop Alert';
        message = `Conversion rate dropped ${Math.abs(changePercent).toFixed(1)}% to ${currentValue.toFixed(2)}%`;
        actionItems = [
          'Check recent website changes or campaigns',
          'Review traffic quality by source',
          'Analyze checkout funnel for new issues',
          'Test website functionality and loading speed'
        ];
      } else if (changePercent && changePercent > 25) {
        title = 'Conversion Rate Improvement';
        message = `Conversion rate improved ${changePercent.toFixed(1)}% to ${currentValue.toFixed(2)}%`;
        actionItems = [
          'Identify what caused the improvement',
          'Scale successful strategies',
          'Document changes for future reference'
        ];
      }
      break;
      
    case 'traffic':
      if (changePercent && changePercent < -30) {
        title = 'Traffic Drop Alert';
        message = `Website traffic dropped ${Math.abs(changePercent).toFixed(1)}% to ${currentValue} visits`;
        actionItems = [
          'Check marketing campaigns and ad spend',
          'Verify SEO rankings haven\'t dropped',
          'Review social media and email performance',
          'Check for technical issues affecting discoverability'
        ];
      } else if (changePercent && changePercent > 50) {
        title = 'Traffic Spike Detected';
        message = `Website traffic increased ${changePercent.toFixed(1)}% to ${currentValue} visits`;
        actionItems = [
          'Monitor conversion rates during traffic spike',
          'Ensure website can handle increased load',
          'Identify traffic source driving the spike',
          'Prepare to scale successful campaigns'
        ];
      }
      break;
      
    case 'revenue':
      if (changePercent && changePercent < -25) {
        title = 'Revenue Drop Alert';
        message = `Revenue dropped ${Math.abs(changePercent).toFixed(1)}% to $${currentValue.toFixed(2)}`;
        actionItems = [
          'Analyze conversion funnel for issues',
          'Check average order value trends',
          'Review recent pricing or promotion changes',
          'Investigate traffic quality changes'
        ];
      }
      break;
      
    case 'cart_abandonment_rate':
      if (currentValue > 80) {
        title = 'High Cart Abandonment Rate';
        message = `Cart abandonment rate is ${currentValue.toFixed(1)}%`;
        actionItems = [
          'Review checkout process for friction points',
          'Check shipping costs and delivery times',
          'Test mobile checkout experience',
          'Consider implementing abandonment recovery campaigns'
        ];
      }
      break;
  }
  
  return {
    id: alertId,
    storeId,
    type: changePercent && changePercent > 0 ? 'opportunity' : 
          rule.severity === 'critical' ? 'problem' : 'performance',
    severity: rule.severity,
    title,
    message,
    metric: rule.metric,
    currentValue,
    previousValue,
    changePercent,
    threshold: rule.threshold,
    actionItems,
    createdAt: new Date(),
    acknowledged: false,
  };
}

async function saveAlert(alert: Alert): Promise<void> {
  // Store in database and cache
  await Promise.all([
    prisma.event.create({
      data: {
        storeId: alert.storeId,
        eventType: 'alert_triggered',
        eventData: alert as any,
        source: 'alert_system',
      }
    }),
    redis.lpush(`alerts:${alert.storeId}`, JSON.stringify(alert)),
    redis.expire(`alerts:${alert.storeId}`, 86400 * 7) // 7 days
  ]);
}

async function updateRuleCooldown(rule: AlertRule): Promise<void> {
  const cacheKey = `alert_rule_cooldown:${rule.id}`;
  await redis.setex(cacheKey, rule.cooldownMinutes * 60, Date.now().toString());
}

// AC-2B-15: Email and in-app notifications with clear next steps
export async function sendAlert(alert: Alert, notificationMethods: string[] = ['in_app']): Promise<void> {
  // For MVP, just log the alert. In production, this would queue notification jobs
  console.log(`Alert triggered for store ${alert.storeId}:`, alert.title);
  
  // Queue notification using existing job types
  await addJob('data_aggregation', {
    type: 'data_aggregation',
    storeId: alert.storeId,
    dateRange: {
      start: new Date(),
      end: new Date(),
    },
    // Additional alert data would be processed here
  });
}

// Get recent alerts for dashboard
export async function getRecentAlerts(storeId: string, limit = 10): Promise<Alert[]> {
  const alertsJson = await redis.lrange(`alerts:${storeId}`, 0, limit - 1);
  return alertsJson.map((json: string) => JSON.parse(json));
}