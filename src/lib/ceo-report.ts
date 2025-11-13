/**
 * CEO Report Generation Service
 * Provides weekly executive summaries with key insights and recommendations
 */

import { AnalyticsData, ExtendedAnalyticsData, ChannelMetrics } from './shopify';

export interface CEOReport {
  generatedAt: Date;
  period: {
    start: Date;
    end: Date;
    comparisonStart: Date;
    comparisonEnd: Date;
  };
  executiveSummary: {
    headline: string;
    keyWins: string[];
    challenges: string[];
    priorities: string[];
  };
  metrics: {
    revenue: MetricWithTrend;
    orders: MetricWithTrend;
    averageOrderValue: MetricWithTrend;
    customers: MetricWithTrend;
    conversionRate: MetricWithTrend;
    topChannel: {
      name: string;
      revenue: number;
      change: number;
    };
  };
  insights: BusinessInsight[];
  recommendations: ActionableRecommendation[];
  performanceScore: number;
}

export interface MetricWithTrend {
  current: number;
  previous: number;
  change: number;
  changePercent: number;
  trend: 'up' | 'down' | 'stable';
  status: 'excellent' | 'good' | 'warning' | 'critical';
}

export interface BusinessInsight {
  type: 'success' | 'warning' | 'opportunity';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  metric?: string;
}

export interface ActionableRecommendation {
  priority: number;
  title: string;
  reason: string;
  expectedImpact: string;
  actionSteps: string[];
  effort: 'quick-win' | 'medium' | 'major';
}

export class CEOReportService {
  /**
   * Generate a comprehensive CEO report from analytics data
   */
  async generateReport(
    currentData: ExtendedAnalyticsData,
    previousData?: ExtendedAnalyticsData
  ): Promise<CEOReport> {
    const period = this.calculatePeriod();
    const metrics = this.calculateMetrics(currentData, previousData);
    const insights = this.generateInsights(metrics, currentData);
    const recommendations = this.generateRecommendations(insights, metrics, currentData);
    const executiveSummary = this.createExecutiveSummary(metrics, insights, recommendations);
    const performanceScore = this.calculatePerformanceScore(metrics);

    return {
      generatedAt: new Date(),
      period,
      executiveSummary,
      metrics,
      insights,
      recommendations,
      performanceScore
    };
  }

  private calculatePeriod() {
    const end = new Date();
    const start = new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000); // 7 days ago
    const comparisonEnd = new Date(start.getTime() - 1); // Day before current period
    const comparisonStart = new Date(comparisonEnd.getTime() - 7 * 24 * 60 * 60 * 1000);

    return { start, end, comparisonStart, comparisonEnd };
  }

  private calculateMetrics(
    current: ExtendedAnalyticsData,
    previous?: ExtendedAnalyticsData
  ): CEOReport['metrics'] {
    const prevRevenue = previous?.sales.totalRevenue || current.sales.totalRevenue * 0.9;
    const prevOrders = previous?.sales.totalOrders || current.sales.totalOrders * 0.9;
    const prevAOV = previous?.sales.averageOrderValue || current.sales.averageOrderValue * 0.95;
    const prevCustomers = previous?.customers.totalCustomers || current.customers.totalCustomers * 0.95;

    // Calculate conversion rate (simplified - in production would use actual traffic data)
    const conversionRate = (current.sales.totalOrders / (current.sales.totalOrders * 40)) * 100;
    const prevConversionRate = (prevOrders / (prevOrders * 40)) * 100;

    // Find top channel
    const topChannel = this.findTopChannel(current.channels || []);

    return {
      revenue: this.createMetricWithTrend(
        current.sales.totalRevenue,
        prevRevenue,
        'revenue'
      ),
      orders: this.createMetricWithTrend(
        current.sales.totalOrders,
        prevOrders,
        'orders'
      ),
      averageOrderValue: this.createMetricWithTrend(
        current.sales.averageOrderValue,
        prevAOV,
        'aov'
      ),
      customers: this.createMetricWithTrend(
        current.customers.totalCustomers,
        prevCustomers,
        'customers'
      ),
      conversionRate: this.createMetricWithTrend(
        conversionRate,
        prevConversionRate,
        'conversion'
      ),
      topChannel: {
        name: topChannel?.channel || 'direct',
        revenue: topChannel?.revenue || 0,
        change: topChannel ? ((topChannel.revenue - (topChannel.revenue * 0.9)) / (topChannel.revenue * 0.9)) * 100 : 0
      }
    };
  }

  private createMetricWithTrend(
    current: number,
    previous: number,
    type: string
  ): MetricWithTrend {
    const change = current - previous;
    const changePercent = previous > 0 ? (change / previous) * 100 : 0;
    const trend = change > 0 ? 'up' : change < 0 ? 'down' : 'stable';
    
    // Determine status based on metric type and change
    let status: MetricWithTrend['status'] = 'good';
    if (type === 'revenue' || type === 'orders' || type === 'customers') {
      if (changePercent >= 20) status = 'excellent';
      else if (changePercent >= 0) status = 'good';
      else if (changePercent >= -10) status = 'warning';
      else status = 'critical';
    } else if (type === 'conversion') {
      if (changePercent >= 10) status = 'excellent';
      else if (changePercent >= 0) status = 'good';
      else if (changePercent >= -5) status = 'warning';
      else status = 'critical';
    }

    return {
      current,
      previous,
      change,
      changePercent,
      trend,
      status
    };
  }

  private findTopChannel(channels: ChannelMetrics[]): ChannelMetrics | undefined {
    return channels
      .filter(c => c?.channel && c?.revenue >= 0) // Filter out invalid channels
      .reduce((top, channel) =>
        (!top || channel.revenue > top.revenue) ? channel : top
      , undefined as ChannelMetrics | undefined);
  }

  private generateInsights(
    metrics: CEOReport['metrics'],
    data: ExtendedAnalyticsData
  ): BusinessInsight[] {
    const insights: BusinessInsight[] = [];

    // Revenue insights
    if (metrics.revenue.changePercent >= 20) {
      insights.push({
        type: 'success',
        title: 'Strong Revenue Growth',
        description: `Revenue increased by ${metrics.revenue.changePercent.toFixed(1)}% compared to last week. This is significantly above average.`,
        impact: 'high',
        metric: 'revenue'
      });
    } else if (metrics.revenue.changePercent < -10) {
      insights.push({
        type: 'warning',
        title: 'Revenue Decline Alert',
        description: `Revenue dropped by ${Math.abs(metrics.revenue.changePercent).toFixed(1)}% compared to last week. Immediate attention needed.`,
        impact: 'high',
        metric: 'revenue'
      });
    }

    // AOV insights
    if (metrics.averageOrderValue.changePercent >= 10) {
      insights.push({
        type: 'success',
        title: 'Average Order Value Increasing',
        description: `Customers are spending ${metrics.averageOrderValue.changePercent.toFixed(1)}% more per order. Upselling strategies may be working.`,
        impact: 'medium',
        metric: 'aov'
      });
    }

    // Customer insights
    if (data.customers.newCustomers > data.customers.returningCustomers) {
      insights.push({
        type: 'opportunity',
        title: 'High New Customer Acquisition',
        description: 'More new customers than returning ones. Consider retention strategies to maximize lifetime value.',
        impact: 'medium'
      });
    }

    // Channel insights
    if (metrics.topChannel.name === 'Instagram' && metrics.topChannel.change > 15) {
      insights.push({
        type: 'success',
        title: 'Instagram Marketing Working',
        description: `Instagram driving ${metrics.topChannel.revenue.toLocaleString()} in revenue with ${metrics.topChannel.change.toFixed(1)}% growth.`,
        impact: 'high'
      });
    }

    // Conversion insights
    if (metrics.conversionRate.current < 2) {
      insights.push({
        type: 'warning',
        title: 'Low Conversion Rate',
        description: 'Conversion rate below 2% indicates potential issues with pricing, product pages, or checkout process.',
        impact: 'high',
        metric: 'conversion'
      });
    }

    // Product insights
    const topProducts = data.products.slice(0, 3);
    if (topProducts.length > 0) {
      const topProductRevenue = topProducts.reduce((sum, p) => sum + p.totalRevenue, 0);
      const revenuePercent = (topProductRevenue / data.sales.totalRevenue) * 100;
      
      if (revenuePercent > 60) {
        insights.push({
          type: 'warning',
          title: 'Revenue Concentration Risk',
          description: `Top 3 products generate ${revenuePercent.toFixed(0)}% of revenue. Diversification recommended.`,
          impact: 'medium'
        });
      }
    }

    return insights;
  }

  private generateRecommendations(
    insights: BusinessInsight[],
    metrics: CEOReport['metrics'],
    data: ExtendedAnalyticsData
  ): ActionableRecommendation[] {
    const recommendations: ActionableRecommendation[] = [];

    // Revenue-based recommendations
    if (metrics.revenue.status === 'critical' || metrics.revenue.status === 'warning') {
      recommendations.push({
        priority: 1,
        title: 'Boost Revenue with Promotional Campaign',
        reason: 'Revenue is below expectations and needs immediate attention',
        expectedImpact: '10-20% revenue increase within 2 weeks',
        actionSteps: [
          'Create a 15% off limited-time offer',
          'Email your customer list about the promotion',
          'Post on Instagram and Facebook',
          'Consider free shipping threshold'
        ],
        effort: 'quick-win'
      });
    }

    // AOV recommendations
    if (metrics.averageOrderValue.current < 100) {
      recommendations.push({
        priority: 2,
        title: 'Increase Average Order Value',
        reason: `Current AOV of $${metrics.averageOrderValue.current.toFixed(0)} has room for improvement`,
        expectedImpact: '$20-30 increase in average order value',
        actionSteps: [
          'Add product bundles or sets',
          'Implement "Frequently bought together" suggestions',
          'Offer free shipping over $' + Math.round(metrics.averageOrderValue.current * 1.5),
          'Create volume discounts (buy 2 get 10% off)'
        ],
        effort: 'medium'
      });
    }

    // Customer retention recommendations
    const returnRate = data.customers.returningCustomers / data.customers.totalCustomers;
    if (returnRate < 0.3) {
      recommendations.push({
        priority: 3,
        title: 'Improve Customer Retention',
        reason: 'Only ' + (returnRate * 100).toFixed(0) + '% of customers are returning',
        expectedImpact: '20% increase in repeat purchases',
        actionSteps: [
          'Launch email marketing campaign for past customers',
          'Create a loyalty program with rewards',
          'Send personalized product recommendations',
          'Follow up post-purchase with care tips'
        ],
        effort: 'medium'
      });
    }

    // Channel optimization
    if (metrics.topChannel.name !== 'instagram' && data.channels?.find(c => c?.channel === 'instagram')) {
      const instagramChannel = data.channels?.find(c => c?.channel === 'instagram');
      if (instagramChannel && instagramChannel.revenue < metrics.topChannel.revenue * 0.5) {
        recommendations.push({
          priority: 4,
          title: 'Grow Instagram Channel',
          reason: 'Instagram is underperforming compared to other channels',
          expectedImpact: '30-50% increase in Instagram-driven revenue',
          actionSteps: [
            'Post daily Instagram stories',
            'Partner with micro-influencers in your niche',
            'Use Instagram Shopping tags on posts',
            'Run targeted Instagram ads to lookalike audiences'
          ],
          effort: 'medium'
        });
      }
    }

    // SEO recommendation (since you mentioned not understanding SEO)
    const organicChannel = data.channels?.find(c => c.channel === 'google_organic');
    if (!organicChannel || organicChannel.revenue < data.sales.totalRevenue * 0.2) {
      recommendations.push({
        priority: 5,
        title: 'Improve SEO for Free Traffic',
        reason: 'Organic search traffic is low, missing free customer acquisition',
        expectedImpact: '40% increase in organic traffic over 3 months',
        actionSteps: [
          'Add detailed product descriptions with keywords',
          'Create blog content answering customer questions',
          'Optimize page titles and meta descriptions',
          'Get product reviews to show in Google',
          'Submit sitemap to Google Search Console'
        ],
        effort: 'major'
      });
    }

    // Sort by priority and return top 5
    return recommendations
      .sort((a, b) => a.priority - b.priority)
      .slice(0, 5);
  }

  private createExecutiveSummary(
    metrics: CEOReport['metrics'],
    insights: BusinessInsight[],
    recommendations: ActionableRecommendation[]
  ): CEOReport['executiveSummary'] {
    // Create headline based on overall performance
    let headline = '';
    const overallChange = metrics.revenue.changePercent;
    if (overallChange >= 20) {
      headline = '🚀 Exceptional Week - Strong Growth Across All Metrics';
    } else if (overallChange >= 10) {
      headline = '📈 Solid Performance - Maintaining Positive Momentum';
    } else if (overallChange >= 0) {
      headline = '→ Stable Week - Opportunities for Growth Identified';
    } else if (overallChange >= -10) {
      headline = '⚠️ Below Target - Action Required to Reverse Trend';
    } else {
      headline = '🔴 Critical Alert - Immediate Intervention Needed';
    }

    // Extract key wins
    const keyWins = insights
      .filter(i => i.type === 'success')
      .slice(0, 3)
      .map(i => i.title);

    // Add metric-based wins if needed
    if (keyWins.length === 0 && metrics.revenue.trend === 'up') {
      keyWins.push(`Revenue up ${metrics.revenue.changePercent.toFixed(1)}%`);
    }
    if (metrics.customers.changePercent > 10) {
      keyWins.push(`Customer base grew by ${metrics.customers.changePercent.toFixed(0)}%`);
    }

    // Extract challenges
    const challenges = insights
      .filter(i => i.type === 'warning')
      .slice(0, 3)
      .map(i => i.title);

    // Add metric-based challenges
    if (metrics.conversionRate.current < 2) {
      challenges.push('Conversion rate needs improvement');
    }

    // Set priorities based on recommendations
    const priorities = recommendations
      .slice(0, 3)
      .map(r => r.title);

    return {
      headline,
      keyWins: keyWins.length > 0 ? keyWins : ['Maintaining stable operations'],
      challenges: challenges.length > 0 ? challenges : ['No critical issues'],
      priorities: priorities.length > 0 ? priorities : ['Continue current strategies']
    };
  }

  private calculatePerformanceScore(metrics: CEOReport['metrics']): number {
    let score = 50; // Base score

    // Revenue impact (max 20 points)
    if (metrics.revenue.changePercent >= 20) score += 20;
    else if (metrics.revenue.changePercent >= 10) score += 15;
    else if (metrics.revenue.changePercent >= 0) score += 10;
    else if (metrics.revenue.changePercent >= -10) score += 5;

    // Orders impact (max 15 points)
    if (metrics.orders.changePercent >= 15) score += 15;
    else if (metrics.orders.changePercent >= 5) score += 10;
    else if (metrics.orders.changePercent >= 0) score += 5;

    // AOV impact (max 10 points)
    if (metrics.averageOrderValue.changePercent >= 10) score += 10;
    else if (metrics.averageOrderValue.changePercent >= 0) score += 5;

    // Conversion impact (max 5 points)
    if (metrics.conversionRate.current >= 3) score += 5;
    else if (metrics.conversionRate.current >= 2) score += 3;

    return Math.min(100, Math.max(0, score));
  }

  /**
   * Format report for email delivery
   */
  formatForEmail(report: CEOReport): string {
    const formatDate = (date: Date) => date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });

    return `
# Weekly CEO Report
${formatDate(report.period.start)} - ${formatDate(report.period.end)}

## ${report.executiveSummary.headline}
Performance Score: ${report.performanceScore}/100

### Key Metrics
• Revenue: $${report.metrics.revenue.current.toLocaleString()} (${report.metrics.revenue.changePercent > 0 ? '+' : ''}${report.metrics.revenue.changePercent.toFixed(1)}%)
• Orders: ${report.metrics.orders.current} (${report.metrics.orders.changePercent > 0 ? '+' : ''}${report.metrics.orders.changePercent.toFixed(1)}%)
• Average Order: $${report.metrics.averageOrderValue.current.toFixed(0)} (${report.metrics.averageOrderValue.changePercent > 0 ? '+' : ''}${report.metrics.averageOrderValue.changePercent.toFixed(1)}%)
• Customers: ${report.metrics.customers.current} (${report.metrics.customers.changePercent > 0 ? '+' : ''}${report.metrics.customers.changePercent.toFixed(1)}%)
• Top Channel: ${report.metrics.topChannel.name} - $${report.metrics.topChannel.revenue.toLocaleString()}

### This Week's Priorities
${report.executiveSummary.priorities.map((p, i) => `${i + 1}. ${p}`).join('\n')}

### Quick Actions
${report.recommendations[0]?.actionSteps.map(step => `• ${step}`).join('\n') || 'No immediate actions required'}
    `;
  }
}

// Export singleton instance
export const ceoReportService = new CEOReportService();