/**
 * Competitive Benchmarking Module
 * Provides industry benchmarks and competitive analysis for Phase 2B
 */

export interface IndustryBenchmark {
  metric: string;
  value: number;
  percentile: number;
  industry: string;
  period: string;
}

export interface CompetitivePosition {
  metric: string;
  yourValue: number;
  industryAverage: number;
  topPerformer: number;
  percentile: number;
  trend: 'improving' | 'stable' | 'declining';
  gap: number;
  opportunity: string;
}

export interface MarketOpportunity {
  id: string;
  type: 'keyword' | 'content' | 'traffic' | 'product';
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  potentialImpact: {
    traffic: number;
    revenue: number;
    timeToImpact: string;
  };
  actionSteps: string[];
  competitors: string[];
}

// Industry benchmark data (in production, this would come from external APIs)
const INDUSTRY_BENCHMARKS: Record<string, any> = {
  ecommerce: {
    conversionRate: { p25: 1.5, p50: 2.5, p75: 3.5, p90: 5.0 },
    averageOrderValue: { p25: 45, p50: 75, p75: 120, p90: 200 },
    cartAbandonmentRate: { p25: 75, p50: 70, p75: 65, p90: 60 },
    bounceRate: { p25: 60, p50: 50, p75: 40, p90: 30 },
    pageLoadTime: { p25: 4.5, p50: 3.0, p75: 2.0, p90: 1.5 },
    returnCustomerRate: { p25: 15, p50: 25, p75: 35, p90: 45 },
    emailOpenRate: { p25: 15, p50: 20, p75: 25, p90: 30 },
    socialEngagementRate: { p25: 0.5, p50: 1.0, p75: 2.0, p90: 3.0 }
  }
};

export class CompetitiveBenchmarkingService {
  /**
   * Get industry benchmarks for comparison
   */
  async getIndustryBenchmarks(industry: string = 'ecommerce'): Promise<IndustryBenchmark[]> {
    const benchmarks = INDUSTRY_BENCHMARKS[industry] || INDUSTRY_BENCHMARKS.ecommerce;
    
    return Object.entries(benchmarks).map(([metric, values]) => ({
      metric: this.formatMetricName(metric),
      value: (values as any).p50,
      percentile: 50,
      industry,
      period: 'last_30_days'
    }));
  }

  /**
   * Calculate competitive position for store metrics
   */
  async calculateCompetitivePosition(
    storeMetrics: Record<string, number>,
    industry: string = 'ecommerce'
  ): Promise<CompetitivePosition[]> {
    const benchmarks = INDUSTRY_BENCHMARKS[industry] || INDUSTRY_BENCHMARKS.ecommerce;
    const positions: CompetitivePosition[] = [];

    for (const [metric, value] of Object.entries(storeMetrics)) {
      const benchmark = benchmarks[metric];
      if (!benchmark) continue;

      const percentile = this.calculatePercentile(value, benchmark);
      const gap = this.calculateGap(value, benchmark.p75, metric);
      
      positions.push({
        metric: this.formatMetricName(metric),
        yourValue: value,
        industryAverage: benchmark.p50,
        topPerformer: benchmark.p90,
        percentile,
        trend: this.getTrend(metric, value),
        gap,
        opportunity: this.identifyOpportunity(metric, percentile, gap)
      });
    }

    return positions;
  }

  /**
   * Identify market opportunities based on competitive gaps
   */
  async identifyMarketOpportunities(
    storeData: any,
    competitiveData: CompetitivePosition[]
  ): Promise<MarketOpportunity[]> {
    const opportunities: MarketOpportunity[] = [];

    // Analyze competitive gaps
    for (const position of competitiveData) {
      if (position.percentile < 50) {
        opportunities.push(this.createOpportunityFromGap(position));
      }
    }

    // Add SEO opportunities
    opportunities.push(...this.identifySEOOpportunities(storeData));

    // Add content opportunities
    opportunities.push(...this.identifyContentOpportunities(storeData));

    // Sort by potential impact
    return opportunities.sort((a: any, b: any) => 
      b.potentialImpact.revenue - a.potentialImpact.revenue
    );
  }

  /**
   * Generate benchmark comparison dashboard data
   */
  async generateBenchmarkDashboard(
    storeMetrics: Record<string, number>
  ): Promise<{
    overall: string;
    positions: CompetitivePosition[];
    opportunities: MarketOpportunity[];
    recommendations: string[];
  }> {
    const positions = await this.calculateCompetitivePosition(storeMetrics);
    const avgPercentile = positions.reduce((sum: any, p: any) => sum + p.percentile, 0) / positions.length;
    
    const overall = this.getOverallRating(avgPercentile);
    const opportunities = await this.identifyMarketOpportunities(storeMetrics, positions);
    const recommendations = this.generateRecommendations(positions, opportunities);

    return {
      overall,
      positions,
      opportunities,
      recommendations
    };
  }

  /**
   * Monitor competitor performance changes
   */
  async monitorCompetitorChanges(
    competitors: string[]
  ): Promise<{
    competitor: string;
    changes: Array<{
      metric: string;
      previousRank: number;
      currentRank: number;
      change: number;
    }>;
  }[]> {
    // In production, this would fetch real competitor data
    // For now, return simulated data
    return competitors.map((competitor: any) => ({
      competitor,
      changes: [
        {
          metric: 'Organic Traffic',
          previousRank: 5,
          currentRank: 3,
          change: 2
        },
        {
          metric: 'Domain Authority',
          previousRank: 8,
          currentRank: 7,
          change: 1
        }
      ]
    }));
  }

  // Private helper methods
  private calculatePercentile(value: number, benchmark: any): number {
    if (value <= benchmark.p25) return 25;
    if (value <= benchmark.p50) return 50;
    if (value <= benchmark.p75) return 75;
    if (value <= benchmark.p90) return 90;
    return 95;
  }

  private calculateGap(current: number, target: number, metric: string): number {
    // For metrics where lower is better (like bounce rate)
    const lowerIsBetter = ['bounceRate', 'cartAbandonmentRate', 'pageLoadTime'];
    
    if (lowerIsBetter.includes(metric)) {
      return ((current - target) / target) * 100;
    }
    
    return ((target - current) / current) * 100;
  }

  private getTrend(metric: string, value: number): 'improving' | 'stable' | 'declining' {
    // In production, this would compare with historical data
    // For now, return a simulated trend
    const random = Math.random();
    if (random < 0.33) return 'improving';
    if (random < 0.66) return 'stable';
    return 'declining';
  }

  private identifyOpportunity(metric: string, percentile: number, gap: number): string {
    if (percentile >= 75) return 'You\'re outperforming most competitors';
    if (percentile >= 50) return `Opportunity to improve by ${Math.round(gap)}%`;
    if (percentile >= 25) return `Significant opportunity - ${Math.round(gap)}% improvement potential`;
    return `Critical improvement needed - ${Math.round(gap)}% behind industry average`;
  }

  private createOpportunityFromGap(position: CompetitivePosition): MarketOpportunity {
    const opportunities: Record<string, MarketOpportunity> = {
      'Conversion Rate': {
        id: `opp-${Date.now()}-conversion`,
        type: 'traffic',
        title: 'Improve Conversion Rate',
        description: `Your conversion rate is ${position.gap.toFixed(1)}% below top performers`,
        difficulty: position.gap > 50 ? 'hard' : position.gap > 25 ? 'medium' : 'easy',
        potentialImpact: {
          traffic: 0,
          revenue: Math.round(position.gap * 1000),
          timeToImpact: '30-60 days'
        },
        actionSteps: [
          'Optimize product page layouts',
          'Improve site speed',
          'Add customer reviews',
          'Simplify checkout process'
        ],
        competitors: ['Top Performer A', 'Top Performer B']
      },
      'Average Order Value': {
        id: `opp-${Date.now()}-aov`,
        type: 'product',
        title: 'Increase Average Order Value',
        description: `AOV is $${position.gap.toFixed(0)} below industry leaders`,
        difficulty: 'medium',
        potentialImpact: {
          traffic: 0,
          revenue: Math.round(position.gap * 500),
          timeToImpact: '14-30 days'
        },
        actionSteps: [
          'Implement product bundles',
          'Add upsell recommendations',
          'Create volume discounts',
          'Offer free shipping thresholds'
        ],
        competitors: ['Industry Leader X', 'Industry Leader Y']
      }
    };

    return opportunities[position.metric] || this.createGenericOpportunity(position);
  }

  private createGenericOpportunity(position: CompetitivePosition): MarketOpportunity {
    return {
      id: `opp-${Date.now()}-generic`,
      type: 'traffic',
      title: `Improve ${position.metric}`,
      description: `Performance gap of ${position.gap.toFixed(1)}% identified`,
      difficulty: 'medium',
      potentialImpact: {
        traffic: 1000,
        revenue: 5000,
        timeToImpact: '30-60 days'
      },
      actionSteps: [
        `Analyze top performers' strategies`,
        `Implement best practices`,
        `Monitor and optimize`
      ],
      competitors: ['Competitor Analysis Needed']
    };
  }

  private identifySEOOpportunities(storeData: any): MarketOpportunity[] {
    return [
      {
        id: `opp-${Date.now()}-seo-1`,
        type: 'keyword',
        title: 'Target High-Value Keywords',
        description: 'Competitors ranking for keywords you\'re missing',
        difficulty: 'medium',
        potentialImpact: {
          traffic: 5000,
          revenue: 15000,
          timeToImpact: '60-90 days'
        },
        actionSteps: [
          'Conduct keyword gap analysis',
          'Create targeted content',
          'Build relevant backlinks',
          'Optimize existing pages'
        ],
        competitors: ['SEO Leader A', 'SEO Leader B']
      }
    ];
  }

  private identifyContentOpportunities(storeData: any): MarketOpportunity[] {
    return [
      {
        id: `opp-${Date.now()}-content-1`,
        type: 'content',
        title: 'Create Buying Guides',
        description: 'Competitors have comprehensive guides driving traffic',
        difficulty: 'easy',
        potentialImpact: {
          traffic: 3000,
          revenue: 8000,
          timeToImpact: '30-45 days'
        },
        actionSteps: [
          'Research top-performing guides',
          'Create comprehensive content',
          'Optimize for search',
          'Promote across channels'
        ],
        competitors: ['Content Leader X']
      }
    ];
  }

  private getOverallRating(avgPercentile: number): string {
    if (avgPercentile >= 75) return 'Excellent - Industry Leader';
    if (avgPercentile >= 50) return 'Good - Above Average';
    if (avgPercentile >= 25) return 'Fair - Needs Improvement';
    return 'Poor - Significant Gaps';
  }

  private generateRecommendations(
    positions: CompetitivePosition[],
    opportunities: MarketOpportunity[]
  ): string[] {
    const recommendations: string[] = [];

    // Add position-based recommendations
    const weakAreas = positions.filter((p: any) => p.percentile < 50);
    if (weakAreas.length > 0) {
      recommendations.push(
        `Focus on improving ${weakAreas[0].metric} - biggest competitive gap`
      );
    }

    // Add opportunity-based recommendations
    if (opportunities.length > 0) {
      const easiest = opportunities.find((o: any) => o.difficulty === 'easy');
      if (easiest) {
        recommendations.push(
          `Quick win: ${easiest.title} - ${easiest.potentialImpact.timeToImpact}`
        );
      }
    }

    // Add trend-based recommendations
    const declining = positions.filter((p: any) => p.trend === 'declining');
    if (declining.length > 0) {
      recommendations.push(
        `Address declining ${declining[0].metric} before it impacts performance`
      );
    }

    return recommendations;
  }

  private formatMetricName(metric: string): string {
    return metric
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  }
}

// Export singleton instance
export const competitiveBenchmarking = new CompetitiveBenchmarkingService();