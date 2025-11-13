// A/B Testing Framework for Shopify Store Optimization
// Statistical analysis and experiment management

export interface ABTestVariant {
  id: string;
  name: string;
  description: string;
  allocation: number; // percentage 0-100
  metrics: {
    visitors: number;
    conversions: number;
    revenue: number;
    conversionRate: number;
    averageOrderValue: number;
  };
}

export interface ABTest {
  id: string;
  name: string;
  description: string;
  hypothesis: string;
  status: 'draft' | 'running' | 'paused' | 'completed' | 'stopped';
  type: 'pricing' | 'product' | 'content' | 'layout' | 'cta' | 'other';
  startDate: Date;
  endDate?: Date;
  variants: {
    control: ABTestVariant;
    treatment: ABTestVariant;
  };
  targetMetric: 'conversion' | 'revenue' | 'engagement' | 'retention';
  sampleSize: {
    required: number;
    current: number;
    percentage: number;
  };
  results?: TestResults;
  settings: {
    confidence: number; // 90, 95, or 99
    minimumEffect: number; // minimum detectable effect (e.g., 0.1 = 10%)
    power: number; // statistical power (typically 0.8)
  };
  winner?: 'control' | 'treatment' | 'no-difference';
}

export interface TestResults {
  isSignificant: boolean;
  pValue: number;
  confidenceInterval: {
    lower: number;
    upper: number;
  };
  lift: {
    absolute: number;
    relative: number; // percentage
  };
  recommendation: string;
  details: {
    controlRate: number;
    treatmentRate: number;
    pooledStandardError: number;
    zScore: number;
  };
  timeToSignificance?: number; // days
  projectedImpact: {
    monthly: number;
    annual: number;
  };
}

export interface TestIdea {
  id: string;
  title: string;
  description: string;
  category: ABTest['type'];
  priority: 'low' | 'medium' | 'high' | 'critical';
  expectedImpact: {
    metric: string;
    improvement: number;
    confidence: 'low' | 'medium' | 'high';
  };
  implementation: {
    difficulty: 'easy' | 'medium' | 'hard';
    timeRequired: string;
    resources: string[];
  };
  source: 'ai-generated' | 'user-suggested' | 'best-practice' | 'competitor-inspired';
  reasoning: string;
}

export class ABTestingService {
  // Calculate required sample size for the test
  calculateSampleSize(
    baselineRate: number,
    minimumEffect: number,
    confidence: number = 0.95,
    power: number = 0.8
  ): number {
    // Z-scores for common confidence levels
    const zAlpha = this.getZScore(confidence);
    const zBeta = this.getZScore(power);
    
    // Calculate sample size using statistical formula
    const p1 = baselineRate;
    const p2 = baselineRate * (1 + minimumEffect);
    const pPooled = (p1 + p2) / 2;
    
    const numerator = Math.pow(zAlpha + zBeta, 2) * 2 * pPooled * (1 - pPooled);
    const denominator = Math.pow(p2 - p1, 2);
    
    return Math.ceil(numerator / denominator);
  }

  // Check if test has reached statistical significance
  checkStatisticalSignificance(test: ABTest): TestResults {
    const control = test.variants.control.metrics;
    const treatment = test.variants.treatment.metrics;
    
    // Calculate conversion rates
    const controlRate = control.conversions / Math.max(control.visitors, 1);
    const treatmentRate = treatment.conversions / Math.max(treatment.visitors, 1);
    
    // Calculate pooled standard error
    const pooledRate = (control.conversions + treatment.conversions) / 
                      (control.visitors + treatment.visitors);
    const pooledSE = Math.sqrt(
      pooledRate * (1 - pooledRate) * 
      (1/control.visitors + 1/treatment.visitors)
    );
    
    // Calculate z-score
    const zScore = (treatmentRate - controlRate) / pooledSE;
    
    // Calculate p-value (two-tailed test)
    const pValue = 2 * (1 - this.normalCDF(Math.abs(zScore)));
    
    // Calculate confidence interval
    const marginOfError = this.getZScore(test.settings.confidence / 100) * pooledSE;
    const difference = treatmentRate - controlRate;
    
    // Calculate lift
    const absoluteLift = treatmentRate - controlRate;
    const relativeLift = (absoluteLift / controlRate) * 100;
    
    // Determine significance
    const isSignificant = pValue < (1 - test.settings.confidence / 100);
    
    // Generate recommendation
    const recommendation = this.generateTestRecommendation(
      isSignificant,
      relativeLift,
      test.sampleSize.percentage
    );
    
    // Calculate projected impact
    const monthlyVisitors = control.visitors * 30 / Math.max(1, this.daysSince(test.startDate));
    const projectedMonthly = monthlyVisitors * absoluteLift * control.averageOrderValue;
    
    return {
      isSignificant,
      pValue,
      confidenceInterval: {
        lower: difference - marginOfError,
        upper: difference + marginOfError
      },
      lift: {
        absolute: absoluteLift,
        relative: relativeLift
      },
      recommendation,
      details: {
        controlRate,
        treatmentRate,
        pooledStandardError: pooledSE,
        zScore
      },
      timeToSignificance: isSignificant ? this.daysSince(test.startDate) : undefined,
      projectedImpact: {
        monthly: projectedMonthly,
        annual: projectedMonthly * 12
      }
    };
  }

  // Generate test ideas based on store data
  async generateTestIdeas(storeData: any): Promise<TestIdea[]> {
    const ideas: TestIdea[] = [];
    
    // Pricing test ideas
    if (storeData.products) {
      ideas.push(...this.generatePricingTests(storeData.products));
    }
    
    // Product page test ideas
    ideas.push(...this.generateProductTests(storeData));
    
    // Content test ideas
    ideas.push(...this.generateContentTests(storeData));
    
    // CTA test ideas
    ideas.push(...this.generateCTATests());
    
    // Sort by priority and expected impact
    return ideas.sort((a: any, b: any) => {
      const priorityScore: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
      const aScore = priorityScore[a.priority as string] * a.expectedImpact.improvement;
      const bScore = priorityScore[b.priority as string] * b.expectedImpact.improvement;
      return bScore - aScore;
    });
  }

  // Monitor running tests and check for early stopping
  monitorTest(test: ABTest): {
    shouldStop: boolean;
    reason?: string;
    currentWinner?: 'control' | 'treatment';
  } {
    // Check if we have enough data
    if (test.sampleSize.current < test.sampleSize.required * 0.1) {
      return { shouldStop: false };
    }
    
    const results = this.checkStatisticalSignificance(test);
    
    // Early stopping for clear winner (very high confidence)
    if (results.pValue < 0.001 && test.sampleSize.percentage > 50) {
      return {
        shouldStop: true,
        reason: 'Clear winner detected with high confidence',
        currentWinner: results.lift.relative > 0 ? 'treatment' : 'control'
      };
    }
    
    // Early stopping for harmful treatment
    if (results.lift.relative < -10 && results.pValue < 0.05) {
      return {
        shouldStop: true,
        reason: 'Treatment is significantly harming performance',
        currentWinner: 'control'
      };
    }
    
    // Check if test has run long enough
    const daysSinceStart = this.daysSince(test.startDate);
    if (daysSinceStart > 30 && test.sampleSize.percentage > 90) {
      return {
        shouldStop: true,
        reason: 'Test has reached maximum duration',
        currentWinner: results.isSignificant ? 
          (results.lift.relative > 0 ? 'treatment' : 'control') : undefined
      };
    }
    
    return { shouldStop: false };
  }

  // Create a new A/B test
  createTest(
    name: string,
    hypothesis: string,
    type: ABTest['type'],
    targetMetric: ABTest['targetMetric'],
    baselineRate: number,
    minimumEffect: number = 0.1
  ): ABTest {
    const testId = `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const sampleSize = this.calculateSampleSize(baselineRate, minimumEffect);
    
    return {
      id: testId,
      name,
      description: '',
      hypothesis,
      status: 'draft',
      type,
      startDate: new Date(),
      variants: {
        control: {
          id: `${testId}_control`,
          name: 'Control',
          description: 'Original version',
          allocation: 50,
          metrics: {
            visitors: 0,
            conversions: 0,
            revenue: 0,
            conversionRate: 0,
            averageOrderValue: 0
          }
        },
        treatment: {
          id: `${testId}_treatment`,
          name: 'Treatment',
          description: 'Modified version',
          allocation: 50,
          metrics: {
            visitors: 0,
            conversions: 0,
            revenue: 0,
            conversionRate: 0,
            averageOrderValue: 0
          }
        }
      },
      targetMetric,
      sampleSize: {
        required: sampleSize * 2, // for both variants
        current: 0,
        percentage: 0
      },
      settings: {
        confidence: 95,
        minimumEffect,
        power: 0.8
      }
    };
  }

  // Private helper methods
  private getZScore(probability: number): number {
    // Z-score lookup for common probabilities
    const zScores: { [key: number]: number } = {
      0.80: 0.84,
      0.85: 1.04,
      0.90: 1.28,
      0.95: 1.96,
      0.99: 2.58
    };
    return zScores[probability] || 1.96;
  }

  private normalCDF(z: number): number {
    // Approximation of cumulative distribution function
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;
    
    const sign = z < 0 ? -1 : 1;
    z = Math.abs(z) / Math.sqrt(2);
    
    const t = 1 / (1 + p * z);
    const t2 = t * t;
    const t3 = t2 * t;
    const t4 = t3 * t;
    const t5 = t4 * t;
    
    const y = t * Math.exp(-z * z + a1 * t + a2 * t2 + a3 * t3 + a4 * t4 + a5 * t5);
    
    return 0.5 * (1 + sign * (1 - y));
  }

  private daysSince(date: Date): number {
    return Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
  }

  private generateTestRecommendation(
    isSignificant: boolean,
    relativeLift: number,
    samplePercentage: number
  ): string {
    if (!isSignificant && samplePercentage < 100) {
      return 'Continue testing - not enough data for conclusive results';
    }
    
    if (!isSignificant && samplePercentage >= 100) {
      return 'No significant difference detected - consider stopping the test';
    }
    
    if (isSignificant && relativeLift > 0) {
      if (relativeLift > 20) {
        return 'Strong winner! Implement treatment immediately';
      }
      return 'Treatment is winning - consider implementing after validation';
    }
    
    if (isSignificant && relativeLift < 0) {
      return 'Control is performing better - keep original version';
    }
    
    return 'Continue monitoring test results';
  }

  private generatePricingTests(products: any[]): TestIdea[] {
    const ideas: TestIdea[] = [];
    
    // Find products with high views but low conversion
    const lowConverters = products.filter((p: any) => 
      p.views > 100 && (p.sales / p.views) < 0.02
    );
    
    lowConverters.forEach((product: any) => {
      ideas.push({
        id: `price_test_${product.id}`,
        title: `Test 10% price reduction for ${product.title}`,
        description: `Product has high traffic but low conversion. Test if price is the barrier.`,
        category: 'pricing',
        priority: 'high',
        expectedImpact: {
          metric: 'conversion',
          improvement: 15,
          confidence: 'medium'
        },
        implementation: {
          difficulty: 'easy',
          timeRequired: '1 hour',
          resources: ['Price update in Shopify']
        },
        source: 'ai-generated',
        reasoning: 'High traffic with low conversion often indicates price sensitivity'
      });
    });
    
    return ideas;
  }

  private generateProductTests(_storeData: any): TestIdea[] {
    return [
      {
        id: 'product_images_test',
        title: 'Test lifestyle images vs product-only images',
        description: 'Compare conversion rates between lifestyle photography and clean product shots',
        category: 'product',
        priority: 'medium',
        expectedImpact: {
          metric: 'conversion',
          improvement: 8,
          confidence: 'medium'
        },
        implementation: {
          difficulty: 'medium',
          timeRequired: '4 hours',
          resources: ['Photography', 'Image editing']
        },
        source: 'best-practice',
        reasoning: 'Lifestyle images help customers visualize product usage'
      },
      {
        id: 'product_description_test',
        title: 'Test bullet points vs paragraph descriptions',
        description: 'Compare scannable bullet points against detailed paragraphs',
        category: 'product',
        priority: 'low',
        expectedImpact: {
          metric: 'engagement',
          improvement: 5,
          confidence: 'low'
        },
        implementation: {
          difficulty: 'easy',
          timeRequired: '2 hours',
          resources: ['Copywriting']
        },
        source: 'best-practice',
        reasoning: 'Users prefer scannable content for quick decision making'
      }
    ];
  }

  private generateContentTests(_storeData: any): TestIdea[] {
    return [
      {
        id: 'headline_urgency_test',
        title: 'Test urgency in product headlines',
        description: 'Add "Limited Stock" or "Selling Fast" to high-performing products',
        category: 'content',
        priority: 'medium',
        expectedImpact: {
          metric: 'conversion',
          improvement: 12,
          confidence: 'high'
        },
        implementation: {
          difficulty: 'easy',
          timeRequired: '1 hour',
          resources: ['Copy update']
        },
        source: 'best-practice',
        reasoning: 'Scarcity and urgency are proven conversion drivers'
      },
      {
        id: 'social_proof_test',
        title: 'Test adding customer review count to product cards',
        description: 'Display "★★★★★ (47 reviews)" on product listing pages',
        category: 'content',
        priority: 'high',
        expectedImpact: {
          metric: 'conversion',
          improvement: 10,
          confidence: 'high'
        },
        implementation: {
          difficulty: 'medium',
          timeRequired: '3 hours',
          resources: ['Developer', 'Review app integration']
        },
        source: 'competitor-inspired',
        reasoning: 'Social proof increases trust and purchase confidence'
      }
    ];
  }

  private generateCTATests(): TestIdea[] {
    return [
      {
        id: 'cta_color_test',
        title: 'Test CTA button color (Green vs Current)',
        description: 'Test if green "Add to Cart" buttons outperform current color',
        category: 'cta',
        priority: 'low',
        expectedImpact: {
          metric: 'conversion',
          improvement: 3,
          confidence: 'low'
        },
        implementation: {
          difficulty: 'easy',
          timeRequired: '30 minutes',
          resources: ['CSS update']
        },
        source: 'best-practice',
        reasoning: 'Green often performs well for positive actions like purchasing'
      },
      {
        id: 'cta_text_test',
        title: 'Test "Add to Cart" vs "Buy Now"',
        description: 'Compare traditional vs direct purchase language',
        category: 'cta',
        priority: 'medium',
        expectedImpact: {
          metric: 'conversion',
          improvement: 5,
          confidence: 'medium'
        },
        implementation: {
          difficulty: 'easy',
          timeRequired: '30 minutes',
          resources: ['Copy change']
        },
        source: 'ai-generated',
        reasoning: 'Direct action words can reduce friction in purchase decision'
      }
    ];
  }
}

export const abTesting = new ABTestingService();