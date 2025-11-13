import { prisma } from './database'
import { redis } from './redis'
import { subDays, subHours } from 'date-fns'

// AC-2B-8: Cart abandonment analysis with recovery opportunities
export interface CartAbandonmentAnalysis {
  storeId: string;
  period: { start: Date; end: Date };
  summary: {
    totalCarts: number;
    abandonedCarts: number;
    abandonmentRate: number;
    potentialRevenue: number;
    recoverableRevenue: number;
  };
  abandonmentReasons: AbandonmentReason[];
  recoveryOpportunities: RecoveryOpportunity[];
  timeBasedInsights: TimeBasedAbandonmentInsight[];
}

export interface AbandonmentReason {
  reason: 'shipping_cost' | 'pricing' | 'checkout_complexity' | 'trust_issues' | 'payment_options' | 'mobile_experience' | 'distraction';
  frequency: number;
  percentage: number;
  avgCartValue: number;
  confidence: number;
  evidence: string[];
  recommendation: string;
}

export interface RecoveryOpportunity {
  type: 'email_campaign' | 'discount_offer' | 'free_shipping' | 'urgency_reminder' | 'product_recommendation';
  priority: 'high' | 'medium' | 'low';
  targetSegment: string;
  potentialRevenue: number;
  expectedRecoveryRate: number;
  implementation: string;
}

export interface TimeBasedAbandonmentInsight {
  timeframe: string; // '0-1h', '1-24h', '1-7d', '7d+'
  abandonnedCarts: number;
  recoveryRate: number;
  averageCartValue: number;
  bestRecoveryAction: string;
}

// Get comprehensive cart abandonment analysis
export async function analyzeCartAbandonment(
  storeId: string,
  startDate: Date,
  endDate: Date
): Promise<CartAbandonmentAnalysis> {
  
  const [cartData, orderData] = await Promise.all([
    getCartAbandonnmentData(storeId, startDate, endDate),
    getRecoveredOrderData(storeId, startDate, endDate)
  ]);

  const summary = calculateAbandonmentSummary(cartData, orderData);
  const reasons = identifyAbandonmentReasons(cartData);
  const opportunities = generateRecoveryOpportunities(cartData, reasons);
  const timeInsights = analyzeTimeBasedPatterns(cartData, orderData);

  return {
    storeId,
    period: { start: startDate, end: endDate },
    summary,
    abandonmentReasons: reasons,
    recoveryOpportunities: opportunities,
    timeBasedInsights: timeInsights,
  };
}

async function getCartAbandonnmentData(storeId: string, startDate: Date, endDate: Date) {
  // Get add-to-cart events
  const cartEvents = await prisma.customerTouchpoint.findMany({
    where: {
      storeId,
      touchpointType: 'add_to_cart',
      timestamp: { gte: startDate, lte: endDate },
    },
    include: {
      customer: {
        select: { id: true, email: true }
      }
    }
  });

  // Group by session and analyze abandonment patterns
  const sessions = new Map();
  
  for (const event of cartEvents) {
    if (!sessions.has(event.sessionId)) {
      sessions.set(event.sessionId, {
        sessionId: event.sessionId,
        customerId: event.customerId,
        customerEmail: event.customer?.email,
        firstCartAdd: event.timestamp,
        lastActivity: event.timestamp,
        cartValue: 0,
        abandoned: true, // Will be set to false if order found
        abandonmentTime: event.timestamp,
        touchpoints: []
      });
    }
    
    const session = sessions.get(event.sessionId);
    session.touchpoints.push(event);
    session.cartValue += Number((event.touchpointData as any)?.price || 0);
    if (event.timestamp > session.lastActivity) {
      session.lastActivity = event.timestamp;
      session.abandonmentTime = event.timestamp;
    }
  }

  return Array.from(sessions.values());
}

async function getRecoveredOrderData(storeId: string, startDate: Date, endDate: Date) {
  return await prisma.order.findMany({
    where: {
      storeId,
      createdAt: { gte: startDate, lte: endDate },
      financialStatus: 'paid'
    },
    select: {
      id: true,
      customerId: true,
      totalPrice: true,
      createdAt: true,
      email: true
    }
  });
}

function calculateAbandonmentSummary(cartData: any[], orderData: any[]) {
  const ordersByCustomer = new Map();
  orderData.forEach((order: any) => {
    const key = order.customerId || order.email;
    if (key) {
      if (!ordersByCustomer.has(key)) {
        ordersByCustomer.set(key, []);
      }
      ordersByCustomer.get(key).push(order);
    }
  });

  let totalCarts = cartData.length;
  let abandonedCarts = 0;
  let potentialRevenue = 0;
  let recoverableRevenue = 0;

  for (const cart of cartData) {
    const customerKey = cart.customerId || cart.customerEmail;
    const hasOrder = customerKey && ordersByCustomer.has(customerKey);
    
    if (!hasOrder) {
      abandonedCarts++;
      potentialRevenue += cart.cartValue;
      
      // Estimate recoverable revenue based on time since abandonment
      const hoursSinceAbandonment = (Date.now() - cart.abandonmentTime.getTime()) / (1000 * 60 * 60);
      if (hoursSinceAbandonment < 24) {
        recoverableRevenue += cart.cartValue * 0.3; // 30% recovery rate within 24h
      } else if (hoursSinceAbandonment < 168) { // 7 days
        recoverableRevenue += cart.cartValue * 0.15; // 15% recovery rate within 7 days
      } else {
        recoverableRevenue += cart.cartValue * 0.05; // 5% recovery rate after 7 days
      }
    }
  }

  const abandonmentRate = totalCarts > 0 ? abandonedCarts / totalCarts : 0;

  return {
    totalCarts,
    abandonedCarts,
    abandonmentRate,
    potentialRevenue,
    recoverableRevenue
  };
}

function identifyAbandonmentReasons(cartData: any[]): AbandonmentReason[] {
  const reasons: AbandonmentReason[] = [];
  
  // Analyze patterns to infer abandonment reasons
  const abandonedCarts = cartData.filter((cart: any) => cart.abandoned);
  
  // Shipping cost shock (high cart value, quick abandonment)
  const shippingShockCarts = abandonedCarts.filter((cart: any) => {
    const touchpoints = cart.touchpoints || [];
    const hasShippingView = touchpoints.some((t: any) => 
      t.touchpointData?.page?.includes('shipping') || 
      t.touchpointData?.event === 'checkout_shipping'
    );
    const quickAbandon = touchpoints.length <= 2;
    return hasShippingView && quickAbandon;
  });

  if (shippingShockCarts.length > 0) {
    reasons.push({
      reason: 'shipping_cost',
      frequency: shippingShockCarts.length,
      percentage: (shippingShockCarts.length / abandonedCarts.length) * 100,
      avgCartValue: shippingShockCarts.reduce((sum: any, cart: any) => sum + cart.cartValue, 0) / shippingShockCarts.length,
      confidence: 0.8,
      evidence: ['Abandonment after viewing shipping costs', 'Short session duration'],
      recommendation: 'Offer free shipping threshold, show shipping costs early, or provide shipping calculator'
    });
  }

  // Checkout complexity (many checkout-related touchpoints)
  const checkoutComplexityCarts = abandonedCarts.filter((cart: any) => {
    const checkoutTouchpoints = (cart.touchpoints || []).filter((t: any) => 
      t.touchpointType === 'checkout_started' || 
      t.touchpointData?.page?.includes('checkout')
    ).length;
    return checkoutTouchpoints > 3;
  });

  if (checkoutComplexityCarts.length > 0) {
    reasons.push({
      reason: 'checkout_complexity',
      frequency: checkoutComplexityCarts.length,
      percentage: (checkoutComplexityCarts.length / abandonedCarts.length) * 100,
      avgCartValue: checkoutComplexityCarts.reduce((sum: any, cart: any) => sum + cart.cartValue, 0) / checkoutComplexityCarts.length,
      confidence: 0.7,
      evidence: ['Multiple checkout interactions before abandonment', 'Extended time in checkout'],
      recommendation: 'Simplify checkout process, add guest checkout, reduce required fields'
    });
  }

  // Mobile experience issues (high mobile abandonment)
  const mobileCarts = abandonedCarts.filter((cart: any) => {
    return (cart.touchpoints || []).some((t: any) => 
      t.touchpointData?.userAgent?.includes('Mobile') || 
      t.touchpointData?.device === 'mobile'
    );
  });

  if (mobileCarts.length / abandonedCarts.length > 0.6) {
    reasons.push({
      reason: 'mobile_experience',
      frequency: mobileCarts.length,
      percentage: (mobileCarts.length / abandonedCarts.length) * 100,
      avgCartValue: mobileCarts.reduce((sum: any, cart: any) => sum + cart.cartValue, 0) / mobileCarts.length,
      confidence: 0.6,
      evidence: ['High mobile abandonment rate', 'Mobile user behavior patterns'],
      recommendation: 'Optimize mobile checkout experience, improve mobile page loading speed'
    });
  }

  // Price sensitivity (high cart values abandoned quickly)
  const priceSensitiveCarts = abandonedCarts.filter((cart: any) => {
    return cart.cartValue > 100 && (cart.touchpoints || []).length <= 3;
  });

  if (priceSensitiveCarts.length > 0) {
    reasons.push({
      reason: 'pricing',
      frequency: priceSensitiveCarts.length,
      percentage: (priceSensitiveCarts.length / abandonedCarts.length) * 100,
      avgCartValue: priceSensitiveCarts.reduce((sum: any, cart: any) => sum + cart.cartValue, 0) / priceSensitiveCarts.length,
      confidence: 0.6,
      evidence: ['High-value carts abandoned quickly', 'Minimal engagement before abandonment'],
      recommendation: 'Highlight value proposition, offer payment plans, add price comparison'
    });
  }

  return reasons.sort((a: any, b: any) => b.frequency - a.frequency);
}

function generateRecoveryOpportunities(cartData: any[], reasons: AbandonmentReason[]): RecoveryOpportunity[] {
  const opportunities: RecoveryOpportunity[] = [];
  const abandonedCarts = cartData.filter((cart: any) => cart.abandoned);

  // Email campaign for recent abandonment
  const recentAbandonment = abandonedCarts.filter((cart: any) => {
    const hoursSince = (Date.now() - cart.abandonmentTime.getTime()) / (1000 * 60 * 60);
    return hoursSince < 24 && cart.customerEmail;
  });

  if (recentAbandonment.length > 0) {
    opportunities.push({
      type: 'email_campaign',
      priority: 'high',
      targetSegment: 'Recent cart abandoners with email',
      potentialRevenue: recentAbandonment.reduce((sum: any, cart: any) => sum + cart.cartValue * 0.25, 0),
      expectedRecoveryRate: 0.25,
      implementation: 'Send personalized email within 1-3 hours with cart contents and gentle reminder'
    });
  }

  // Shipping cost recovery
  const shippingIssue = reasons.find((r: any) => r.reason === 'shipping_cost');
  if (shippingIssue) {
    opportunities.push({
      type: 'free_shipping',
      priority: 'high',
      targetSegment: 'Shipping cost sensitive customers',
      potentialRevenue: shippingIssue.avgCartValue * shippingIssue.frequency * 0.4,
      expectedRecoveryRate: 0.4,
      implementation: 'Offer time-limited free shipping or discount to cover shipping'
    });
  }

  // Discount for high-value abandonments
  const highValueCarts = abandonedCarts.filter((cart: any) => cart.cartValue > 200);
  if (highValueCarts.length > 0) {
    opportunities.push({
      type: 'discount_offer',
      priority: 'medium',
      targetSegment: 'High-value cart abandoners',
      potentialRevenue: highValueCarts.reduce((sum: any, cart: any) => sum + cart.cartValue * 0.9 * 0.2, 0), // 10% discount, 20% recovery
      expectedRecoveryRate: 0.2,
      implementation: 'Send 10-15% discount code for carts over $200'
    });
  }

  return opportunities.sort((a: any, b: any) => b.potentialRevenue - a.potentialRevenue);
}

function analyzeTimeBasedPatterns(cartData: any[], orderData: any[]): TimeBasedAbandonmentInsight[] {
  const timeframes = [
    { label: '0-1h', min: 0, max: 1 },
    { label: '1-24h', min: 1, max: 24 },
    { label: '1-7d', min: 24, max: 168 },
    { label: '7d+', min: 168, max: Infinity }
  ];

  return timeframes.map((timeframe: any) => {
    const cartsInTimeframe = cartData.filter((cart: any) => {
      const hoursSince = (Date.now() - cart.abandonmentTime.getTime()) / (1000 * 60 * 60);
      return hoursSince >= timeframe.min && hoursSince < timeframe.max;
    });

    const recoveredInTimeframe = cartsInTimeframe.filter((cart: any) => !cart.abandoned);
    const recoveryRate = cartsInTimeframe.length > 0 ? recoveredInTimeframe.length / cartsInTimeframe.length : 0;
    const avgCartValue = cartsInTimeframe.length > 0 
      ? cartsInTimeframe.reduce((sum: any, cart: any) => sum + cart.cartValue, 0) / cartsInTimeframe.length 
      : 0;

    let bestAction = 'Email reminder';
    if (timeframe.label === '0-1h') bestAction = 'Real-time popup or notification';
    else if (timeframe.label === '1-24h') bestAction = 'Email campaign with urgency';
    else if (timeframe.label === '1-7d') bestAction = 'Discount offer or free shipping';
    else bestAction = 'Retargeting ads or product recommendations';

    return {
      timeframe: timeframe.label,
      abandonnedCarts: cartsInTimeframe.length,
      recoveryRate,
      averageCartValue: avgCartValue,
      bestRecoveryAction: bestAction
    };
  });
}

// Cache cart abandonment analysis
export async function getCachedCartAbandonmentAnalysis(storeId: string): Promise<CartAbandonmentAnalysis | null> {
  const cacheKey = `cart_abandonment:${storeId}:30d`;
  const cached = await redis.get(cacheKey);
  
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch (error) {
      console.error('Failed to parse cached cart abandonment data:', error);
    }
  }

  // Generate fresh analysis
  const endDate = new Date();
  const startDate = subDays(endDate, 30);
  const analysis = await analyzeCartAbandonment(storeId, startDate, endDate);
  
  // Cache for 6 hours
  await redis.setex(cacheKey, 21600, JSON.stringify(analysis));
  
  return analysis;
}