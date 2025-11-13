// Predictive Analytics Models for Business Intelligence
// Customer Lifetime Value, Churn Prediction, Demand Forecasting

export interface CustomerProfile {
  id: string;
  email: string;
  totalOrders: number;
  totalSpent: number;
  firstOrderDate: Date;
  lastOrderDate: Date;
  daysSinceLastOrder: number;
  averageOrderValue: number;
  orderFrequency: number; // orders per month
  productsPerOrder: number;
  returnsCount: number;
  favoriteCategories: string[];
}

export interface CLVPrediction {
  customerId: string;
  predictedCLV: number;
  confidence: number;
  currentValue: number;
  predictedFutureValue: number;
  factors: {
    purchaseFrequency: number;
    averageOrderValue: number;
    retentionProbability: number;
    expectedLifespan: number; // in months
  };
  segment: 'champion' | 'loyal' | 'potential' | 'new' | 'at-risk' | 'lost';
  recommendedActions: string[];
}

export interface ChurnPrediction {
  customerId: string;
  churnRisk: 'low' | 'medium' | 'high' | 'critical';
  churnProbability: number; // 0-100%
  daysUntilChurn: number;
  reasons: string[];
  preventionStrategies: string[];
  winBackCost: number;
  retentionValue: number;
}

export interface DemandForecast {
  productId: string;
  productName: string;
  currentStock: number;
  predictions: {
    next7Days: number;
    next30Days: number;
    next90Days: number;
  };
  confidence: number;
  seasonalFactors: {
    trend: 'increasing' | 'stable' | 'decreasing';
    seasonalIndex: number;
    holidayImpact: boolean;
  };
  recommendations: {
    reorderPoint: number;
    reorderQuantity: number;
    stockoutRisk: 'low' | 'medium' | 'high';
    overstockRisk: 'low' | 'medium' | 'high';
  };
}

export interface RevenueForecast {
  period: string;
  predicted: number;
  confidenceInterval: {
    lower: number;
    upper: number;
  };
  drivers: {
    factor: string;
    impact: number;
    direction: 'positive' | 'negative';
  }[];
  assumptions: string[];
  risks: string[];
}

export class PredictiveAnalyticsService {
  // Customer Lifetime Value Prediction
  async predictCustomerLifetimeValue(customer: CustomerProfile): Promise<CLVPrediction> {
    // Calculate historical metrics
    const monthsSinceFirst = this.monthsBetween(customer.firstOrderDate, new Date());
    const purchaseFrequency = customer.totalOrders / Math.max(monthsSinceFirst, 1);
    const averageOrderValue = customer.totalSpent / Math.max(customer.totalOrders, 1);
    
    // Calculate retention probability based on recency and frequency
    const retentionProbability = this.calculateRetentionProbability(customer);
    
    // Estimate customer lifespan
    const expectedLifespan = this.estimateCustomerLifespan(customer, retentionProbability);
    
    // Calculate predicted CLV
    const predictedFutureValue = averageOrderValue * purchaseFrequency * expectedLifespan * retentionProbability;
    const predictedCLV = customer.totalSpent + predictedFutureValue;
    
    // Determine customer segment
    const segment = this.determineCustomerSegment(customer, predictedCLV, retentionProbability);
    
    // Generate recommendations
    const recommendedActions = this.generateCLVActions(segment, customer, retentionProbability);
    
    // Calculate confidence based on data quality
    const confidence = this.calculatePredictionConfidence(customer);
    
    return {
      customerId: customer.id,
      predictedCLV,
      confidence,
      currentValue: customer.totalSpent,
      predictedFutureValue,
      factors: {
        purchaseFrequency,
        averageOrderValue,
        retentionProbability,
        expectedLifespan
      },
      segment,
      recommendedActions
    };
  }

  // Churn Prediction
  async predictChurn(customer: CustomerProfile): Promise<ChurnPrediction> {
    // Calculate churn indicators
    const recencyScore = this.calculateRecencyScore(customer.daysSinceLastOrder);
    const frequencyScore = this.calculateFrequencyScore(customer.orderFrequency);
    const monetaryScore = this.calculateMonetaryScore(customer.totalSpent);
    const engagementScore = (recencyScore + frequencyScore + monetaryScore) / 3;
    
    // Calculate churn probability
    const churnProbability = this.calculateChurnProbability(customer, engagementScore);
    
    // Determine risk level
    const churnRisk = this.determineChurnRisk(churnProbability, customer.daysSinceLastOrder);
    
    // Estimate days until churn
    const daysUntilChurn = this.estimateDaysUntilChurn(customer, churnProbability);
    
    // Identify churn reasons
    const reasons = this.identifyChurnReasons(customer, engagementScore);
    
    // Generate prevention strategies
    const preventionStrategies = this.generatePreventionStrategies(churnRisk, reasons, customer);
    
    // Calculate financial impact
    const winBackCost = this.estimateWinBackCost(customer);
    const retentionValue = customer.averageOrderValue * customer.orderFrequency * 12; // Annual value
    
    return {
      customerId: customer.id,
      churnRisk,
      churnProbability,
      daysUntilChurn,
      reasons,
      preventionStrategies,
      winBackCost,
      retentionValue
    };
  }

  // Demand Forecasting
  async forecastDemand(
    productId: string,
    productName: string,
    salesHistory: { date: Date; quantity: number }[],
    currentStock: number
  ): Promise<DemandForecast> {
    // Calculate historical metrics
    const averageDailySales = this.calculateAverageDailySales(salesHistory);
    const trend = this.calculateTrend(salesHistory);
    const seasonalIndex = this.calculateSeasonalIndex(salesHistory);
    
    // Generate predictions
    const predictions = {
      next7Days: Math.round(averageDailySales * 7 * seasonalIndex * trend.factor),
      next30Days: Math.round(averageDailySales * 30 * seasonalIndex * trend.factor),
      next90Days: Math.round(averageDailySales * 90 * seasonalIndex * trend.factor)
    };
    
    // Calculate confidence based on data variance
    const confidence = this.calculateForecastConfidence(salesHistory);
    
    // Determine seasonal factors
    const seasonalFactors = {
      trend: trend.direction,
      seasonalIndex,
      holidayImpact: this.checkHolidayImpact()
    };
    
    // Calculate inventory recommendations
    const leadTime = 7; // days
    const safetyStock = averageDailySales * leadTime * 1.5; // 50% buffer
    const reorderPoint = Math.round(averageDailySales * leadTime + safetyStock);
    const reorderQuantity = Math.round(averageDailySales * 30); // One month supply
    
    // Assess stock risks
    const daysOfStock = currentStock / Math.max(averageDailySales, 0.1);
    const stockoutRisk = daysOfStock < 7 ? 'high' : daysOfStock < 14 ? 'medium' : 'low';
    const overstockRisk = daysOfStock > 90 ? 'high' : daysOfStock > 60 ? 'medium' : 'low';
    
    return {
      productId,
      productName,
      currentStock,
      predictions,
      confidence,
      seasonalFactors,
      recommendations: {
        reorderPoint,
        reorderQuantity,
        stockoutRisk,
        overstockRisk
      }
    };
  }

  // Revenue Forecasting
  async forecastRevenue(
    historicalRevenue: { date: Date; amount: number }[],
    period: string
  ): Promise<RevenueForecast> {
    // Calculate trend and seasonality
    const trend = this.calculateRevenueTrend(historicalRevenue);
    const seasonality = this.calculateSeasonality(historicalRevenue);
    const average = historicalRevenue.reduce((sum: any, r: any) => sum + r.amount, 0) / historicalRevenue.length;
    
    // Generate prediction
    const predicted = average * trend.factor * seasonality;
    
    // Calculate confidence interval (simplified)
    const variance = this.calculateVariance(historicalRevenue.map((r: any) => r.amount));
    const stdDev = Math.sqrt(variance);
    const confidenceInterval = {
      lower: predicted - (stdDev * 1.96), // 95% confidence
      upper: predicted + (stdDev * 1.96)
    };
    
    // Identify key drivers
    const drivers = [
      {
        factor: 'Historical Trend',
        impact: (trend.factor - 1) * 100,
        direction: trend.factor > 1 ? 'positive' as const : 'negative' as const
      },
      {
        factor: 'Seasonal Pattern',
        impact: (seasonality - 1) * 100,
        direction: seasonality > 1 ? 'positive' as const : 'negative' as const
      }
    ];
    
    // Generate assumptions and risks
    const assumptions = [
      'Historical patterns will continue',
      'No major market disruptions',
      'Marketing spend remains consistent',
      'Product availability maintained'
    ];
    
    const risks = [];
    if (variance > average * 0.3) risks.push('High revenue volatility detected');
    if (trend.factor < 0.9) risks.push('Declining trend may continue');
    if (seasonality < 0.8) risks.push('Entering low season period');
    
    return {
      period,
      predicted,
      confidenceInterval,
      drivers,
      assumptions,
      risks
    };
  }

  // Helper Methods
  private monthsBetween(date1: Date, date2: Date): number {
    return (date2.getFullYear() - date1.getFullYear()) * 12 + 
           (date2.getMonth() - date1.getMonth());
  }

  private calculateRetentionProbability(customer: CustomerProfile): number {
    // Based on recency and frequency
    const recencyFactor = Math.max(0, 1 - (customer.daysSinceLastOrder / 365));
    const frequencyFactor = Math.min(1, customer.orderFrequency / 2); // Cap at 2 orders/month
    return (recencyFactor * 0.6 + frequencyFactor * 0.4);
  }

  private estimateCustomerLifespan(customer: CustomerProfile, retention: number): number {
    // Average customer lifespan in months
    const baseLifespan = 24; // 2 years average
    const retentionMultiplier = 1 + (retention - 0.5); // Adjust based on retention
    const frequencyMultiplier = Math.min(2, customer.orderFrequency); // High frequency = longer lifespan
    return Math.round(baseLifespan * retentionMultiplier * frequencyMultiplier);
  }

  private determineCustomerSegment(
    customer: CustomerProfile,
    clv: number,
    retention: number
  ): CLVPrediction['segment'] {
    if (customer.totalOrders === 1) return 'new';
    if (customer.daysSinceLastOrder > 180) return 'lost';
    if (customer.daysSinceLastOrder > 90) return 'at-risk';
    if (clv > 5000 && retention > 0.8) return 'champion';
    if (retention > 0.6) return 'loyal';
    return 'potential';
  }

  private generateCLVActions(
    segment: CLVPrediction['segment'],
    _customer: CustomerProfile,
    _retention: number
  ): string[] {
    const actions: string[] = [];
    
    switch (segment) {
      case 'champion':
        actions.push('Offer VIP program membership');
        actions.push('Request product reviews and testimonials');
        actions.push('Provide early access to new products');
        break;
      case 'loyal':
        actions.push('Send personalized thank you message');
        actions.push('Offer loyalty rewards program');
        actions.push('Upsell premium products');
        break;
      case 'potential':
        actions.push('Send targeted product recommendations');
        actions.push('Offer limited-time discount');
        actions.push('Educate about product benefits');
        break;
      case 'new':
        actions.push('Send welcome series emails');
        actions.push('Offer first-time buyer discount');
        actions.push('Provide excellent onboarding experience');
        break;
      case 'at-risk':
        actions.push('Send win-back campaign immediately');
        actions.push('Offer special comeback discount');
        actions.push('Survey for feedback on experience');
        break;
      case 'lost':
        actions.push('Add to re-engagement campaign');
        actions.push('Send "We miss you" message with incentive');
        actions.push('Consider removing from active marketing');
        break;
    }
    
    return actions;
  }

  private calculatePredictionConfidence(customer: CustomerProfile): number {
    // Higher confidence with more data points
    const orderFactor = Math.min(1, customer.totalOrders / 10);
    const timeFactor = Math.min(1, this.monthsBetween(customer.firstOrderDate, new Date()) / 12);
    return (orderFactor * 0.6 + timeFactor * 0.4);
  }

  private calculateRecencyScore(daysSince: number): number {
    if (daysSince < 30) return 1.0;
    if (daysSince < 60) return 0.8;
    if (daysSince < 90) return 0.6;
    if (daysSince < 180) return 0.4;
    return 0.2;
  }

  private calculateFrequencyScore(ordersPerMonth: number): number {
    if (ordersPerMonth > 2) return 1.0;
    if (ordersPerMonth > 1) return 0.8;
    if (ordersPerMonth > 0.5) return 0.6;
    if (ordersPerMonth > 0.25) return 0.4;
    return 0.2;
  }

  private calculateMonetaryScore(totalSpent: number): number {
    if (totalSpent > 5000) return 1.0;
    if (totalSpent > 2000) return 0.8;
    if (totalSpent > 1000) return 0.6;
    if (totalSpent > 500) return 0.4;
    return 0.2;
  }

  private calculateChurnProbability(customer: CustomerProfile, engagement: number): number {
    const baseChurn = 30; // 30% base churn rate
    const recencyPenalty = Math.min(50, customer.daysSinceLastOrder / 2);
    const engagementBonus = engagement * 30;
    return Math.max(0, Math.min(100, baseChurn + recencyPenalty - engagementBonus));
  }

  private determineChurnRisk(probability: number, daysSince: number): ChurnPrediction['churnRisk'] {
    if (probability > 80 || daysSince > 120) return 'critical';
    if (probability > 60 || daysSince > 90) return 'high';
    if (probability > 40 || daysSince > 60) return 'medium';
    return 'low';
  }

  private estimateDaysUntilChurn(customer: CustomerProfile, probability: number): number {
    const avgDaysBetweenOrders = 30 / customer.orderFrequency;
    const churnMultiplier = 2 - (probability / 100); // Higher prob = sooner churn
    return Math.round(avgDaysBetweenOrders * churnMultiplier);
  }

  private identifyChurnReasons(customer: CustomerProfile, engagement: number): string[] {
    const reasons: string[] = [];
    
    if (customer.daysSinceLastOrder > 90) {
      reasons.push('No recent purchase activity');
    }
    if (customer.orderFrequency < 0.5) {
      reasons.push('Low purchase frequency');
    }
    if (customer.returnsCount > customer.totalOrders * 0.2) {
      reasons.push('High return rate indicates dissatisfaction');
    }
    if (engagement < 0.4) {
      reasons.push('Low overall engagement score');
    }
    if (customer.averageOrderValue < 50) {
      reasons.push('Low average order value');
    }
    
    return reasons.length > 0 ? reasons : ['General inactivity pattern'];
  }

  private generatePreventionStrategies(
    risk: ChurnPrediction['churnRisk'],
    reasons: string[],
    _customer: CustomerProfile
  ): string[] {
    const strategies: string[] = [];
    
    // Risk-based strategies
    switch (risk) {
      case 'critical':
        strategies.push('Send immediate win-back offer (30% discount)');
        strategies.push('Personal phone call from customer service');
        break;
      case 'high':
        strategies.push('Send personalized re-engagement email');
        strategies.push('Offer exclusive limited-time promotion (20% off)');
        break;
      case 'medium':
        strategies.push('Include in targeted email campaign');
        strategies.push('Send product recommendations based on history');
        break;
      case 'low':
        strategies.push('Continue regular marketing communications');
        strategies.push('Monitor for changes in behavior');
        break;
    }
    
    // Reason-specific strategies
    if (reasons.includes('High return rate indicates dissatisfaction')) {
      strategies.push('Survey for product quality feedback');
      strategies.push('Offer product replacement or store credit');
    }
    if (reasons.includes('Low purchase frequency')) {
      strategies.push('Create subscription option for regular purchases');
      strategies.push('Send reminder emails for replenishment');
    }
    
    return strategies;
  }

  private estimateWinBackCost(customer: CustomerProfile): number {
    // Estimate based on customer value
    const discountAmount = customer.averageOrderValue * 0.25; // 25% discount
    const marketingCost = 10; // Email and ad costs
    return discountAmount + marketingCost;
  }

  private calculateAverageDailySales(history: { date: Date; quantity: number }[]): number {
    if (history.length === 0) return 0;
    const total = history.reduce((sum: any, h: any) => sum + h.quantity, 0);
    return total / history.length;
  }

  private calculateTrend(history: { date: Date; quantity: number }[]): { 
    direction: 'increasing' | 'stable' | 'decreasing';
    factor: number;
  } {
    if (history.length < 2) return { direction: 'stable', factor: 1 };
    
    // Simple linear regression
    const n = history.length;
    const x = history.map((_, i) => i);
    const y = history.map((h: any) => h.quantity);
    
    const sumX = x.reduce((a: any, b: any) => a + b, 0);
    const sumY = y.reduce((a: any, b: any) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum: any, xi: any) => sum + xi * xi, 0);
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const avgY = sumY / n;
    
    const trendPercent = (slope / avgY) * 100;
    
    if (trendPercent > 5) return { direction: 'increasing', factor: 1 + (trendPercent / 100) };
    if (trendPercent < -5) return { direction: 'decreasing', factor: 1 + (trendPercent / 100) };
    return { direction: 'stable', factor: 1 };
  }

  private calculateSeasonalIndex(history: { date: Date; quantity: number }[]): number {
    // Simplified seasonal calculation
    const currentMonth = new Date().getMonth();
    const monthlyAverages: number[] = new Array(12).fill(0);
    const monthCounts: number[] = new Array(12).fill(0);
    
    history.forEach((h: any) => {
      const month = h.date.getMonth();
      monthlyAverages[month] += h.quantity;
      monthCounts[month]++;
    });
    
    for (let i = 0; i < 12; i++) {
      if (monthCounts[i] > 0) {
        monthlyAverages[i] /= monthCounts[i];
      }
    }
    
    const overallAverage = history.reduce((sum: any, h: any) => sum + h.quantity, 0) / history.length;
    const currentMonthAverage = monthlyAverages[currentMonth] || overallAverage;
    
    return currentMonthAverage / overallAverage || 1;
  }

  private checkHolidayImpact(): boolean {
    const now = new Date();
    const month = now.getMonth();
    const day = now.getDate();
    
    // Check for major shopping seasons
    if (month === 10 && day > 15) return true; // Black Friday period
    if (month === 11) return true; // December holidays
    if (month === 0 && day < 15) return true; // New Year sales
    if (month === 6) return true; // Summer sales
    
    return false;
  }

  private calculateForecastConfidence(history: { date: Date; quantity: number }[]): number {
    if (history.length < 7) return 0.3;
    if (history.length < 30) return 0.5;
    if (history.length < 90) return 0.7;
    return 0.85;
  }

  private calculateRevenueTrend(history: { date: Date; amount: number }[]): { 
    direction: 'increasing' | 'stable' | 'decreasing';
    factor: number;
  } {
    if (history.length < 2) return { direction: 'stable', factor: 1 };
    
    const recentAvg = history.slice(-7).reduce((sum: any, h: any) => sum + h.amount, 0) / 7;
    const overallAvg = history.reduce((sum: any, h: any) => sum + h.amount, 0) / history.length;
    
    const factor = recentAvg / overallAvg;
    
    if (factor > 1.1) return { direction: 'increasing', factor };
    if (factor < 0.9) return { direction: 'decreasing', factor };
    return { direction: 'stable', factor: 1 };
  }

  private calculateSeasonality(history: { date: Date; amount: number }[]): number {
    // Simplified seasonality - compare current period to same period last year
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const thisYearData = history.filter((h: any) => 
      h.date.getFullYear() === currentYear && 
      h.date.getMonth() === currentMonth
    );
    
    const lastYearData = history.filter((h: any) => 
      h.date.getFullYear() === currentYear - 1 && 
      h.date.getMonth() === currentMonth
    );
    
    if (lastYearData.length === 0) return 1;
    
    const thisYearAvg = thisYearData.reduce((sum: any, h: any) => sum + h.amount, 0) / Math.max(thisYearData.length, 1);
    const lastYearAvg = lastYearData.reduce((sum: any, h: any) => sum + h.amount, 0) / lastYearData.length;
    
    return thisYearAvg / lastYearAvg || 1;
  }

  private calculateVariance(values: number[]): number {
    const mean = values.reduce((sum: any, v: any) => sum + v, 0) / values.length;
    const squaredDiffs = values.map((v: any) => Math.pow(v - mean, 2));
    return squaredDiffs.reduce((sum: any, v: any) => sum + v, 0) / values.length;
  }
}

export const predictiveAnalytics = new PredictiveAnalyticsService();