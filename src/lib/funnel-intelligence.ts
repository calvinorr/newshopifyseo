import { prisma } from './database'
import { redis } from './redis'
import { startOfDay, subDays, format } from 'date-fns'

// AC-2B-6: Automated conversion bottleneck identification
export interface ConversionFunnel {
  id: string;
  name: string;
  steps: FunnelStep[];
  overallConversionRate: number;
  totalEntrants: number;
  completions: number;
  bottlenecks: FunnelBottleneck[];
  period: {
    start: Date;
    end: Date;
  };
}

export interface FunnelStep {
  id: string;
  name: string;
  order: number;
  entrants: number;
  completions: number;
  conversionRate: number;
  avgTimeOnStep: number; // seconds
  dropoffRate: number;
  status: 'excellent' | 'good' | 'needs_attention' | 'critical';
}

export interface FunnelBottleneck {
  stepId: string;
  stepName: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  dropoffRate: number;
  impactScore: number; // Potential revenue impact
  recommendations: string[];
  causes: BottleneckCause[];
}

export interface BottleneckCause {
  type: 'high_bounce' | 'slow_loading' | 'form_abandonment' | 'pricing_shock' | 'trust_issues' | 'mobile_issues';
  confidence: number; // 0-1
  evidence: string[];
  recommendation: string;
}

// AC-2B-7: Funnel analysis across traffic sources and time periods
export interface FunnelComparison {
  baseline: ConversionFunnel;
  comparisons: Array<{
    label: string;
    funnel: ConversionFunnel;
    insights: ComparisonInsight[];
  }>;
}

export interface ComparisonInsight {
  type: 'improvement' | 'decline' | 'opportunity';
  stepName: string;
  metric: string;
  difference: number;
  significance: 'high' | 'medium' | 'low';
  recommendation: string;
}

// Standard e-commerce funnel definition
const ECOMMERCE_FUNNEL_STEPS = [
  { id: 'landing', name: 'Landing Page View', order: 1, event: 'page_view' },
  { id: 'product', name: 'Product View', order: 2, event: 'product_view' },
  { id: 'cart', name: 'Add to Cart', order: 3, event: 'add_to_cart' },
  { id: 'checkout', name: 'Checkout Started', order: 4, event: 'checkout_started' },
  { id: 'purchase', name: 'Purchase Completed', order: 5, event: 'purchase' },
];

// AC-2B-6: Analyze conversion funnel and identify bottlenecks
export async function analyzeConversionFunnel(
  storeId: string,
  startDate: Date,
  endDate: Date,
  trafficSource?: string
): Promise<ConversionFunnel> {
  
  // Get funnel data
  const funnelData = await getFunnelData(storeId, startDate, endDate, trafficSource);
  const steps = calculateFunnelSteps(funnelData);
  const bottlenecks = identifyBottlenecks(steps, funnelData);
  
  const totalEntrants = steps[0]?.entrants || 0;
  const completions = steps[steps.length - 1]?.completions || 0;
  const overallConversionRate = totalEntrants > 0 ? completions / totalEntrants : 0;

  return {
    id: `funnel_${storeId}_${startDate.getTime()}`,
    name: trafficSource ? `${trafficSource} Conversion Funnel` : 'Overall Conversion Funnel',
    steps,
    overallConversionRate,
    totalEntrants,
    completions,
    bottlenecks,
    period: { start: startDate, end: endDate },
  };
}

async function getFunnelData(
  storeId: string, 
  startDate: Date, 
  endDate: Date, 
  trafficSource?: string
) {
  const whereClause = {
    storeId,
    timestamp: { gte: startDate, lte: endDate },
    ...(trafficSource && { utmSource: trafficSource }),
  };

  // Get all customer touchpoints for the period
  const touchpoints = await prisma.customerTouchpoint.findMany({
    where: whereClause,
    select: {
      sessionId: true,
      customerId: true,
      touchpointType: true,
      timestamp: true,
      touchpointData: true,
      utmSource: true,
      utmMedium: true,
    },
    orderBy: { timestamp: 'asc' },
  });

  // Get orders for the period
  const orders = await prisma.order.findMany({
    where: {
      storeId,
      createdAt: { gte: startDate, lte: endDate },
      financialStatus: 'paid',
      ...(trafficSource && { utmSource: trafficSource }),
    },
    select: {
      id: true,
      customerId: true,
      totalPrice: true,
      createdAt: true,
      utmSource: true,
    },
  });

  return { touchpoints, orders };
}

function calculateFunnelSteps(funnelData: any): FunnelStep[] {
  const { touchpoints, orders } = funnelData;
  const sessions = groupTouchpointsBySessions(touchpoints);
  const steps: FunnelStep[] = [];

  // Calculate each funnel step
  for (const stepDef of ECOMMERCE_FUNNEL_STEPS) {
    const stepSessions = getSessionsForStep(sessions, stepDef, orders);
    const previousStep = steps[steps.length - 1];
    const entrants = previousStep ? previousStep.completions : stepSessions.entrants;
    
    const conversionRate = entrants > 0 ? stepSessions.completions / entrants : 0;
    const dropoffRate = 1 - conversionRate;
    
    steps.push({
      id: stepDef.id,
      name: stepDef.name,
      order: stepDef.order,
      entrants,
      completions: stepSessions.completions,
      conversionRate,
      avgTimeOnStep: stepSessions.avgTimeOnStep,
      dropoffRate,
      status: getStepStatus(conversionRate, dropoffRate),
    });
  }

  return steps;
}

function groupTouchpointsBySessions(touchpoints: any[]) {
  const sessions = new Map<string, any>();

  for (const touchpoint of touchpoints) {
    const sessionId = touchpoint.sessionId;
    
    if (!sessions.has(sessionId)) {
      sessions.set(sessionId, {
        sessionId,
        customerId: touchpoint.customerId,
        utmSource: touchpoint.utmSource,
        touchpoints: [],
        events: new Set(),
        startTime: touchpoint.timestamp,
        endTime: touchpoint.timestamp,
      });
    }

    const session = sessions.get(sessionId);
    session.touchpoints.push(touchpoint);
    session.events.add(touchpoint.touchpointType);
    
    if (touchpoint.timestamp < session.startTime) {
      session.startTime = touchpoint.timestamp;
    }
    if (touchpoint.timestamp > session.endTime) {
      session.endTime = touchpoint.timestamp;
    }
  }

  return Array.from(sessions.values());
}

function getSessionsForStep(sessions: any[], stepDef: any, orders: any[]) {
  let entrants = 0;
  let completions = 0;
  let totalTimeOnStep = 0;

  if (stepDef.id === 'landing') {
    // All sessions are entrants for landing page
    entrants = sessions.length;
    completions = sessions.filter((s: any) => s.events.has('page_view')).length;
  } else if (stepDef.id === 'product') {
    completions = sessions.filter((s: any) => s.events.has('product_view') || s.events.has('page_view')).length;
  } else if (stepDef.id === 'cart') {
    completions = sessions.filter((s: any) => s.events.has('add_to_cart')).length;
  } else if (stepDef.id === 'checkout') {
    completions = sessions.filter((s: any) => s.events.has('checkout_started')).length;
  } else if (stepDef.id === 'purchase') {
    // Count sessions that resulted in orders
    const orderSessions = new Set(orders.map((o: any) => `session_${o.customerId || 'anon'}`));
    completions = sessions.filter((s: any) => orderSessions.has(s.sessionId) || s.events.has('purchase')).length;
  }

  const avgTimeOnStep = completions > 0 ? totalTimeOnStep / completions : 0;

  return { entrants, completions, avgTimeOnStep };
}

function getStepStatus(conversionRate: number, dropoffRate: number): 'excellent' | 'good' | 'needs_attention' | 'critical' {
  if (conversionRate > 0.8) return 'excellent';
  if (conversionRate > 0.6) return 'good';
  if (conversionRate > 0.3) return 'needs_attention';
  return 'critical';
}

// AC-2B-6: Identify conversion bottlenecks automatically
function identifyBottlenecks(steps: FunnelStep[], funnelData: any): FunnelBottleneck[] {
  const bottlenecks: FunnelBottleneck[] = [];

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    
    // Identify bottlenecks based on drop-off rate and conversion thresholds
    if (step.dropoffRate > 0.5 || step.conversionRate < 0.3) {
      const severity = getSeverity(step.dropoffRate, step.conversionRate, step.entrants);
      const causes = analyzeCauses(step, funnelData);
      const impactScore = calculateImpactScore(step, steps);
      
      bottlenecks.push({
        stepId: step.id,
        stepName: step.name,
        severity,
        dropoffRate: step.dropoffRate,
        impactScore,
        recommendations: generateBottleneckRecommendations(step, causes),
        causes,
      });
    }
  }

  return bottlenecks.sort((a: any, b: any) => b.impactScore - a.impactScore);
}

function getSeverity(dropoffRate: number, conversionRate: number, traffic: number): 'low' | 'medium' | 'high' | 'critical' {
  const impactFactor = traffic / 1000; // Normalize traffic impact
  
  if (dropoffRate > 0.8 && impactFactor > 0.5) return 'critical';
  if (dropoffRate > 0.6 && impactFactor > 0.3) return 'high';
  if (dropoffRate > 0.4) return 'medium';
  return 'low';
}

function analyzeCauses(step: FunnelStep, funnelData: any): BottleneckCause[] {
  const causes: BottleneckCause[] = [];

  // Analyze different potential causes based on step type and data
  switch (step.id) {
    case 'landing':
      if (step.dropoffRate > 0.7) {
        causes.push({
          type: 'high_bounce',
          confidence: 0.8,
          evidence: ['High bounce rate on landing pages', 'Short session duration'],
          recommendation: 'Improve landing page relevance and loading speed',
        });
      }
      break;
      
    case 'product':
      if (step.dropoffRate > 0.6) {
        causes.push({
          type: 'trust_issues',
          confidence: 0.6,
          evidence: ['Users not viewing products after landing'],
          recommendation: 'Add customer reviews, better product images, and trust badges',
        });
      }
      break;
      
    case 'cart':
      if (step.dropoffRate > 0.5) {
        causes.push({
          type: 'pricing_shock',
          confidence: 0.7,
          evidence: ['High drop-off at add to cart stage'],
          recommendation: 'Review pricing strategy, add price comparison, highlight value proposition',
        });
      }
      break;
      
    case 'checkout':
      if (step.dropoffRate > 0.3) {
        causes.push({
          type: 'form_abandonment',
          confidence: 0.8,
          evidence: ['Checkout abandonment'],
          recommendation: 'Simplify checkout process, add guest checkout, reduce form fields',
        });
      }
      break;
  }

  return causes;
}

function calculateImpactScore(step: FunnelStep, allSteps: FunnelStep[]): number {
  // Calculate potential revenue impact based on traffic and conversion improvement potential
  const trafficWeight = step.entrants / 1000;
  const improvementPotential = step.dropoffRate * 0.5; // Assume 50% improvement possible
  const downstreamImpact = allSteps.slice(step.order).reduce((sum: any, s: any) => sum + s.entrants, 0) / 1000;
  
  return Math.round((trafficWeight + improvementPotential + downstreamImpact) * 100);
}

function generateBottleneckRecommendations(step: FunnelStep, causes: BottleneckCause[]): string[] {
  const recommendations = new Set<string>();
  
  // Add cause-specific recommendations
  causes.forEach((cause: any) => {
    recommendations.add(cause.recommendation);
  });
  
  // Add general step-specific recommendations
  switch (step.id) {
    case 'landing':
      recommendations.add('Optimize page loading speed');
      recommendations.add('Improve mobile experience');
      break;
    case 'product':
      recommendations.add('Add detailed product descriptions');
      recommendations.add('Include customer reviews and ratings');
      break;
    case 'cart':
      recommendations.add('Show shipping costs early');
      recommendations.add('Add urgency indicators (limited stock, etc.)');
      break;
    case 'checkout':
      recommendations.add('Offer multiple payment options');
      recommendations.add('Add security badges and trust signals');
      break;
  }
  
  return Array.from(recommendations);
}

// AC-2B-7: Compare funnels across traffic sources and time periods  
export async function compareFunnels(
  storeId: string,
  baselineParams: { start: Date; end: Date; source?: string },
  comparisons: Array<{ label: string; start: Date; end: Date; source?: string }>
): Promise<FunnelComparison> {
  
  const baseline = await analyzeConversionFunnel(
    storeId, 
    baselineParams.start, 
    baselineParams.end, 
    baselineParams.source
  );

  const comparisonResults = await Promise.all(
    comparisons.map(async (comp) => {
      const funnel = await analyzeConversionFunnel(storeId, comp.start, comp.end, comp.source);
      const insights = generateComparisonInsights(baseline, funnel);
      
      return {
        label: comp.label,
        funnel,
        insights,
      };
    })
  );

  return {
    baseline,
    comparisons: comparisonResults,
  };
}

function generateComparisonInsights(baseline: ConversionFunnel, comparison: ConversionFunnel): ComparisonInsight[] {
  const insights: ComparisonInsight[] = [];

  // Compare each step
  for (let i = 0; i < baseline.steps.length; i++) {
    const baseStep = baseline.steps[i];
    const compStep = comparison.steps[i];
    
    if (!compStep) continue;

    const conversionDiff = compStep.conversionRate - baseStep.conversionRate;
    const dropoffDiff = compStep.dropoffRate - baseStep.dropoffRate;
    
    // Significant conversion rate changes
    if (Math.abs(conversionDiff) > 0.05) {
      insights.push({
        type: conversionDiff > 0 ? 'improvement' : 'decline',
        stepName: baseStep.name,
        metric: 'Conversion Rate',
        difference: conversionDiff,
        significance: Math.abs(conversionDiff) > 0.15 ? 'high' : Math.abs(conversionDiff) > 0.1 ? 'medium' : 'low',
        recommendation: conversionDiff > 0 
          ? `Continue strategies that improved ${baseStep.name} conversion`
          : `Investigate causes of ${baseStep.name} conversion decline`,
      });
    }
  }

  // Overall funnel performance
  const overallDiff = comparison.overallConversionRate - baseline.overallConversionRate;
  if (Math.abs(overallDiff) > 0.02) {
    insights.push({
      type: overallDiff > 0 ? 'improvement' : 'decline',
      stepName: 'Overall Funnel',
      metric: 'Overall Conversion Rate',
      difference: overallDiff,
      significance: Math.abs(overallDiff) > 0.05 ? 'high' : 'medium',
      recommendation: overallDiff > 0
        ? 'Scale successful strategies across all traffic sources'
        : 'Review recent changes that may have impacted overall performance',
    });
  }

  return insights;
}

// AC-2B-8 & 2B-9: Cart abandonment and product page optimization will be implemented next
// This provides the foundation for those features