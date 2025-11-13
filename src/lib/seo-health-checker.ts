// SEO Health Checker - Phase 3A-1: Traffic Light System
// Based on analysis of 250 yarn products with 77% avg score

export interface SEOHealthScore {
  overall: {
    score: number; // 0-100
    status: 'critical' | 'needs-work' | 'good' | 'excellent';
    trend: 'improving' | 'stable' | 'declining';
    color: 'red' | 'yellow' | 'green';
  };
  categories: {
    titles: CategoryHealth;
    descriptions: CategoryHealth;
    images: CategoryHealth;
    structure: CategoryHealth;
    keywords: CategoryHealth;
  };
  quickWins: QuickWin[];
  summary: {
    totalProducts: number;
    productsNeedingHelp: number;
    estimatedTrafficGain: string;
    timeToFix: string;
  };
}

export interface CategoryHealth {
  score: number;
  status: 'critical' | 'needs-work' | 'good' | 'excellent';
  color: 'red' | 'yellow' | 'green';
  issues: string[];
  improvements: string[];
  affectedProducts: number;
}

export interface QuickWin {
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  difficulty: 'easy' | 'medium' | 'hard';
  timeRequired: string;
  affectedProducts: number;
  expectedGain: string;
  action: string;
}

export class SEOHealthChecker {
  
  // Main method to analyze SEO health automatically
  async analyzeSEOHealth(products: any[]): Promise<SEOHealthScore> {
    if (!products || products.length === 0) {
      return this.getEmptyScore();
    }

    // Analyze each category
    const titles = this.analyzeTitles(products);
    const descriptions = this.analyzeDescriptions(products);
    const images = this.analyzeImages(products);
    const structure = this.analyzeStructure(products);
    const keywords = this.analyzeKeywords(products);

    // Calculate overall score
    const overallScore = Math.round(
      (titles.score + descriptions.score + images.score + structure.score + keywords.score) / 5
    );

    const overall = {
      score: overallScore,
      status: this.getStatusFromScore(overallScore),
      trend: 'stable' as const, // TODO: Calculate based on historical data
      color: this.getColorFromScore(overallScore)
    };

    // Generate quick wins
    const quickWins = this.generateQuickWins(products, { titles, descriptions, images, structure, keywords });

    return {
      overall,
      categories: { titles, descriptions, images, structure, keywords },
      quickWins,
      summary: {
        totalProducts: products.length,
        productsNeedingHelp: this.countProductsNeedingHelp(products),
        estimatedTrafficGain: this.estimateTrafficGain(overallScore, products.length),
        timeToFix: this.estimateTimeToFix(quickWins)
      }
    };
  }

  // Analyze product titles
  private analyzeTitles(products: any[]): CategoryHealth {
    let score = 100;
    const issues: string[] = [];
    const improvements: string[] = [];
    let affectedProducts = 0;

    const shortTitles = products.filter((p: any) => !p.title || p.title.length < 20);
    const longTitles = products.filter((p: any) => p.title && p.title.length > 70);
    const missingKeywords = products.filter((p: any) => 
      !this.hasKeywords(p.title, ['hand-dyed', 'yarn', 'alpaca', 'silk', 'natural'])
    );

    if (shortTitles.length > 0) {
      score -= Math.min(30, (shortTitles.length / products.length) * 100);
      affectedProducts += shortTitles.length;
      issues.push(`${shortTitles.length} products have titles that are too short`);
      improvements.push('Add fiber content and key features to titles');
    }

    if (longTitles.length > 0) {
      score -= Math.min(15, (longTitles.length / products.length) * 50);
      affectedProducts += longTitles.length;
      issues.push(`${longTitles.length} products have titles that are too long`);
      improvements.push('Shorten titles to under 70 characters');
    }

    if (missingKeywords.length > 0) {
      score -= Math.min(25, (missingKeywords.length / products.length) * 80);
      affectedProducts += missingKeywords.length;
      issues.push(`${missingKeywords.length} products missing key search terms`);
      improvements.push('Add "hand-dyed yarn" and fiber types to titles');
    }

    return {
      score: Math.max(0, score),
      status: this.getStatusFromScore(score),
      color: this.getColorFromScore(score),
      issues,
      improvements,
      affectedProducts: Math.min(affectedProducts, products.length)
    };
  }

  // Analyze product descriptions
  private analyzeDescriptions(products: any[]): CategoryHealth {
    let score = 100;
    const issues: string[] = [];
    const improvements: string[] = [];
    let affectedProducts = 0;

    const shortDescriptions = products.filter((p: any) => {
      const desc = p.body_html || p.description || '';
      const cleanDesc = desc.replace(/<[^>]*>/g, '');
      return cleanDesc.length < 150;
    });

    const veryShortDescriptions = products.filter((p: any) => {
      const desc = p.body_html || p.description || '';
      const cleanDesc = desc.replace(/<[^>]*>/g, '');
      return cleanDesc.length < 50;
    });

    const missingCareInfo = products.filter((p: any) => {
      const desc = (p.body_html || p.description || '').toLowerCase();
      return !desc.includes('wash') && !desc.includes('care');
    });

    if (veryShortDescriptions.length > 0) {
      score -= Math.min(40, (veryShortDescriptions.length / products.length) * 100);
      affectedProducts += veryShortDescriptions.length;
      issues.push(`${veryShortDescriptions.length} products have very short descriptions`);
      improvements.push('Add fiber details, care instructions, and project ideas');
    }

    if (shortDescriptions.length > 0) {
      score -= Math.min(25, (shortDescriptions.length / products.length) * 80);
      affectedProducts += shortDescriptions.length;
      issues.push(`${shortDescriptions.length} products need longer descriptions`);
      improvements.push('Expand descriptions to 200+ words with storytelling');
    }

    if (missingCareInfo.length > 0) {
      score -= Math.min(15, (missingCareInfo.length / products.length) * 50);
      affectedProducts += missingCareInfo.length;
      issues.push(`${missingCareInfo.length} products missing care instructions`);
      improvements.push('Add washing and care guidance for natural fibers');
    }

    return {
      score: Math.max(0, score),
      status: this.getStatusFromScore(score),
      color: this.getColorFromScore(score),
      issues,
      improvements,
      affectedProducts: Math.min(affectedProducts, products.length)
    };
  }

  // Analyze product images
  private analyzeImages(products: any[]): CategoryHealth {
    let score = 100;
    const issues: string[] = [];
    const improvements: string[] = [];
    let affectedProducts = 0;

    const noImages = products.filter((p: any) => !p.images || p.images.length === 0);
    const fewImages = products.filter((p: any) => p.images && p.images.length < 3);
    const missingAltText = products.filter((p: any) => 
      p.images && p.images.some((img: any) => !img.alt || !img.altText)
    );

    if (noImages.length > 0) {
      score -= Math.min(50, (noImages.length / products.length) * 100);
      affectedProducts += noImages.length;
      issues.push(`${noImages.length} products have no images`);
      improvements.push('Add professional product photography');
    }

    if (fewImages.length > 0) {
      score -= Math.min(30, (fewImages.length / products.length) * 80);
      affectedProducts += fewImages.length;
      issues.push(`${fewImages.length} products need more images`);
      improvements.push('Add texture close-ups and lifestyle shots');
    }

    if (missingAltText.length > 0) {
      score -= Math.min(20, (missingAltText.length / products.length) * 60);
      affectedProducts += missingAltText.length;
      issues.push(`${missingAltText.length} products missing image descriptions`);
      improvements.push('Add descriptive alt text for accessibility and SEO');
    }

    return {
      score: Math.max(0, score),
      status: this.getStatusFromScore(score),
      color: this.getColorFromScore(score),
      issues,
      improvements,
      affectedProducts: Math.min(affectedProducts, products.length)
    };
  }

  // Analyze site structure and organization
  private analyzeStructure(products: any[]): CategoryHealth {
    let score = 100;
    const issues: string[] = [];
    const improvements: string[] = [];
    let affectedProducts = 0;

    const missingCategories = products.filter((p: any) => !p.product_type || p.product_type.trim() === '');
    const missingVendor = products.filter((p: any) => !p.vendor || p.vendor.trim() === '');
    const poorHandles = products.filter((p: any) => 
      !p.handle || p.handle.includes('unsure') || p.handle.includes('copy')
    );

    if (missingCategories.length > 0) {
      score -= Math.min(25, (missingCategories.length / products.length) * 80);
      affectedProducts += missingCategories.length;
      issues.push(`${missingCategories.length} products missing categories`);
      improvements.push('Organize products into clear categories (Yarn, Fiber Weight, etc.)');
    }

    if (missingVendor.length > 0) {
      score -= Math.min(15, (missingVendor.length / products.length) * 50);
      affectedProducts += missingVendor.length;
      issues.push(`${missingVendor.length} products missing brand/vendor`);
      improvements.push('Set consistent vendor/brand name for all products');
    }

    if (poorHandles.length > 0) {
      score -= Math.min(20, (poorHandles.length / products.length) * 60);
      affectedProducts += poorHandles.length;
      issues.push(`${poorHandles.length} products have poor URL handles`);
      improvements.push('Create descriptive, SEO-friendly product URLs');
    }

    return {
      score: Math.max(0, score),
      status: this.getStatusFromScore(score),
      color: this.getColorFromScore(score),
      issues,
      improvements,
      affectedProducts: Math.min(affectedProducts, products.length)
    };
  }

  // Analyze keywords and tags
  private analyzeKeywords(products: any[]): CategoryHealth {
    let score = 100;
    const issues: string[] = [];
    const improvements: string[] = [];
    let affectedProducts = 0;

    const noTags = products.filter((p: any) => !p.tags || p.tags.length === 0);
    const fewTags = products.filter((p: any) => p.tags && p.tags.length < 3);
    const missingKeywordTags = products.filter((p: any) => {
      const tags = Array.isArray(p.tags) ? p.tags.join(' ') : (p.tags || '');
      return !this.hasKeywords(tags.toLowerCase(), ['yarn', 'hand-dyed', 'natural']);
    });

    if (noTags.length > 0) {
      score -= Math.min(30, (noTags.length / products.length) * 80);
      affectedProducts += noTags.length;
      issues.push(`${noTags.length} products have no tags`);
      improvements.push('Add relevant tags for discoverability');
    }

    if (fewTags.length > 0) {
      score -= Math.min(20, (fewTags.length / products.length) * 60);
      affectedProducts += fewTags.length;
      issues.push(`${fewTags.length} products need more tags`);
      improvements.push('Add fiber type, weight, and color tags');
    }

    if (missingKeywordTags.length > 0) {
      score -= Math.min(25, (missingKeywordTags.length / products.length) * 70);
      affectedProducts += missingKeywordTags.length;
      issues.push(`${missingKeywordTags.length} products missing key tags`);
      improvements.push('Add "hand-dyed", "yarn", and "natural" tags');
    }

    return {
      score: Math.max(0, score),
      status: this.getStatusFromScore(score),
      color: this.getColorFromScore(score),
      issues,
      improvements,
      affectedProducts: Math.min(affectedProducts, products.length)
    };
  }

  // Generate quick wins based on analysis
  private generateQuickWins(products: any[], categories: any): QuickWin[] {
    const quickWins: QuickWin[] = [];

    // Title optimization quick win
    const shortTitles = products.filter((p: any) => !p.title || p.title.length < 20);
    if (shortTitles.length > 10) {
      quickWins.push({
        title: 'Optimize Product Titles',
        description: 'Add "Hand-Dyed Yarn" and fiber content to short titles',
        impact: 'high',
        difficulty: 'easy',
        timeRequired: '2-3 minutes per product',
        affectedProducts: shortTitles.length,
        expectedGain: '+15% search visibility',
        action: 'Edit titles to include key search terms and fiber details'
      });
    }

    // Missing categories quick win
    const missingCategories = products.filter((p: any) => !p.product_type);
    if (missingCategories.length > 10) {
      quickWins.push({
        title: 'Add Product Categories',
        description: 'Organize products into proper categories for better navigation',
        impact: 'medium',
        difficulty: 'easy',
        timeRequired: '1 minute per product',
        affectedProducts: missingCategories.length,
        expectedGain: '+10% discoverability',
        action: 'Set product types: Yarn, Lace Weight, DK Weight, etc.'
      });
    }

    // Tags quick win
    const noTags = products.filter((p: any) => !p.tags || p.tags.length === 0);
    if (noTags.length > 10) {
      quickWins.push({
        title: 'Add Missing Tags',
        description: 'Add essential tags for product discoverability',
        impact: 'medium',
        difficulty: 'easy',
        timeRequired: '1-2 minutes per product',
        affectedProducts: noTags.length,
        expectedGain: '+8% internal search improvement',
        action: 'Add tags: hand-dyed, yarn, natural-dyes, fiber-type, color'
      });
    }

    return quickWins.sort((a: any, b: any) => {
      const impactScore: Record<string, number> = { high: 3, medium: 2, low: 1 };
      const difficultyScore: Record<string, number> = { easy: 3, medium: 2, hard: 1 };
      const aScore = impactScore[a.impact as string] * difficultyScore[a.difficulty as string];
      const bScore = impactScore[b.impact as string] * difficultyScore[b.difficulty as string];
      return bScore - aScore;
    });
  }

  // Helper methods
  private hasKeywords(text: string, keywords: string[]): boolean {
    const lowerText = text.toLowerCase();
    return keywords.some((keyword: any) => lowerText.includes(keyword.toLowerCase()));
  }

  private getStatusFromScore(score: number): 'critical' | 'needs-work' | 'good' | 'excellent' {
    if (score >= 90) return 'excellent';
    if (score >= 75) return 'good';
    if (score >= 50) return 'needs-work';
    return 'critical';
  }

  private getColorFromScore(score: number): 'red' | 'yellow' | 'green' {
    if (score >= 75) return 'green';
    if (score >= 50) return 'yellow';
    return 'red';
  }

  private countProductsNeedingHelp(products: any[]): number {
    // Products needing help in any major category
    return products.filter((p: any) => {
      const titleShort = !p.title || p.title.length < 20;
      const descShort = !p.description || p.description.length < 150;
      const fewImages = !p.images || p.images.length < 3;
      return titleShort || descShort || fewImages;
    }).length;
  }

  private estimateTrafficGain(score: number, productCount: number): string {
    if (score >= 85) return '5-10% potential increase';
    if (score >= 70) return '15-25% potential increase';
    if (score >= 50) return '30-50% potential increase';
    return '50-100% potential increase';
  }

  private estimateTimeToFix(quickWins: QuickWin[]): string {
    const totalProducts = quickWins.reduce((sum: any, qw: any) => sum + qw.affectedProducts, 0);
    const hours = Math.ceil(totalProducts * 3 / 60); // 3 minutes average per fix
    if (hours < 8) return `${hours} hours`;
    if (hours < 40) return `${Math.ceil(hours / 8)} days`;
    return `${Math.ceil(hours / 40)} weeks`;
  }

  private getEmptyScore(): SEOHealthScore {
    const emptyCategory: CategoryHealth = {
      score: 0,
      status: 'critical',
      color: 'red',
      issues: ['No products found'],
      improvements: ['Connect your Shopify store'],
      affectedProducts: 0
    };

    return {
      overall: {
        score: 0,
        status: 'critical',
        trend: 'stable',
        color: 'red'
      },
      categories: {
        titles: emptyCategory,
        descriptions: emptyCategory,
        images: emptyCategory,
        structure: emptyCategory,
        keywords: emptyCategory
      },
      quickWins: [],
      summary: {
        totalProducts: 0,
        productsNeedingHelp: 0,
        estimatedTrafficGain: 'No data available',
        timeToFix: 'No data available'
      }
    };
  }
}

export const seoHealthChecker = new SEOHealthChecker();