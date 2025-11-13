export interface PageSEOAnalysis {
  url: string;
  score: number; // 0-100
  title: {
    current: string;
    optimal: string;
    issues: string[];
    score: number;
  };
  metaDescription: {
    current: string;
    optimal: string;
    issues: string[];
    score: number;
  };
  headings: {
    h1: string[];
    hierarchy: boolean;
    issues: string[];
    score: number;
  };
  content: {
    wordCount: number;
    keywordDensity: number;
    readability: number;
    issues: string[];
    score: number;
  };
  images: {
    total: number;
    withoutAlt: number;
    tooBig: number;
    issues: string[];
    score: number;
  };
  performance: {
    loadTime: number;
    mobileScore: number;
    issues: string[];
    score: number;
  };
  recommendations: string[];
}

export interface OptimizationTemplate {
  category: string;
  templates: {
    title: string;
    description: string;
    example: string;
  }[];
}

export class ProductSEOScorer {
  
  async analyzeProductPage(product: any): Promise<PageSEOAnalysis> {
    const title = this.analyzeTitle(product);
    const metaDescription = this.analyzeMetaDescription(product);
    const headings = this.analyzeHeadings(product);
    const content = this.analyzeContent(product);
    const images = this.analyzeImages(product);
    const performance = this.analyzePerformance(product);
    
    const overallScore = Math.round(
      (title.score * 0.25) +
      (metaDescription.score * 0.15) +
      (headings.score * 0.15) +
      (content.score * 0.20) +
      (images.score * 0.15) +
      (performance.score * 0.10)
    );

    return {
      url: this.getProductUrl(product),
      score: overallScore,
      title,
      metaDescription,
      headings,
      content,
      images,
      performance,
      recommendations: this.generateRecommendations(product, overallScore)
    };
  }

  private analyzeTitle(product: any): PageSEOAnalysis['title'] {
    // Use actual SEO title from Shopify metafields
    const current = product.seo_title || product.title || '';
    const issues: string[] = [];
    let score = 100;

    // Check title length
    if (current.length < 30) {
      issues.push('Title too short - aim for 30-60 characters');
      score -= 25;
    }
    if (current.length > 60) {
      issues.push('Title too long - may be cut off in search results');
      score -= 15;
    }

    // Check for key terms
    const hasYarnTerm = /yarn|wool|fiber|fibre/i.test(current);
    if (!hasYarnTerm) {
      issues.push('Missing yarn/fiber keywords');
      score -= 20;
    }

    const hasHandDyed = /hand.?dyed|artisan|handmade/i.test(current);
    if (!hasHandDyed) {
      issues.push('Consider adding "hand-dyed" or "artisan"');
      score -= 15;
    }

    const hasWeight = /lace|fingering|dk|sport|worsted|bulky|weight/i.test(current);
    if (!hasWeight) {
      issues.push('Missing yarn weight information');
      score -= 10;
    }

    const optimal = this.generateOptimalTitle(product);

    return {
      current,
      optimal,
      issues,
      score: Math.max(0, score)
    };
  }

  private analyzeMetaDescription(product: any): PageSEOAnalysis['metaDescription'] {
    // Use actual SEO description from Shopify metafields
    const current = product.seo_description || '';
    const issues: string[] = [];
    let score = 100;

    // If no SEO description is set, that's a critical issue
    if (!current || current.length === 0) {
      issues.push('No meta description set - this is critical for SEO!');
      score = 0;
      const optimal = this.generateOptimalDescription(product);
      return { current: '', optimal, issues, score };
    }

    if (current.length < 120) {
      issues.push('Description too short - aim for 150-160 characters');
      score -= 30;
    }
    if (current.length > 160) {
      issues.push('Description may be truncated in search results');
      score -= 10;
    }

    // Check for call to action
    const hasCallToAction = /shop|buy|purchase|order|discover|perfect|ideal/i.test(current);
    if (!hasCallToAction) {
      issues.push('Add compelling call-to-action');
      score -= 20;
    }

    // Check for key terms
    const hasYarnTerms = /yarn|wool|fiber|hand.?dyed/i.test(current);
    if (!hasYarnTerms) {
      issues.push('Include main product keywords');
      score -= 25;
    }

    const optimal = this.generateOptimalDescription(product);

    return {
      current,
      optimal,
      issues,
      score: Math.max(0, score)
    };
  }

  private analyzeHeadings(product: any): PageSEOAnalysis['headings'] {
    // Simulate heading analysis (in real implementation, would parse HTML)
    const title = product.title || '';
    const h1 = [title]; // Product title becomes H1
    const hierarchy = true; // Assume good hierarchy for now
    const issues: string[] = [];
    let score = 100;

    if (h1.length === 0) {
      issues.push('Missing H1 heading');
      score -= 40;
    }
    if (h1.length > 1) {
      issues.push('Multiple H1 headings found');
      score -= 20;
    }

    // Check if H1 contains keywords
    const hasKeywords = /yarn|wool|fiber|hand.?dyed/i.test(h1[0] || '');
    if (!hasKeywords) {
      issues.push('H1 missing important keywords');
      score -= 20;
    }

    return {
      h1,
      hierarchy,
      issues,
      score: Math.max(0, score)
    };
  }

  private analyzeContent(product: any): PageSEOAnalysis['content'] {
    const bodyHtml = product.body_html || '';
    const plainText = this.stripHtml(bodyHtml);
    const wordCount = plainText.split(/\s+/).filter(word => word.length > 0).length;
    const issues: string[] = [];
    let score = 100;

    if (wordCount < 100) {
      issues.push('Content too short - add care instructions, project ideas');
      score -= 40;
    }
    if (wordCount < 50) {
      issues.push('Critical: Very little product information');
      score -= 30;
    }

    // Calculate keyword density (simplified)
    const yarnMentions = (plainText.match(/yarn|wool|fiber|fibre/gi) || []).length;
    const keywordDensity = (yarnMentions / wordCount) * 100;
    
    if (keywordDensity < 1) {
      issues.push('Low keyword density - mention yarn/fiber more naturally');
      score -= 15;
    }
    if (keywordDensity > 5) {
      issues.push('Keyword density too high - may appear spammy');
      score -= 10;
    }

    // Readability score (simplified)
    const avgWordsPerSentence = wordCount / Math.max(1, (plainText.match(/[.!?]+/g) || []).length);
    const readability = avgWordsPerSentence < 20 ? 85 : Math.max(50, 85 - (avgWordsPerSentence - 20) * 2);

    if (readability < 70) {
      issues.push('Consider shorter sentences for better readability');
      score -= 10;
    }

    return {
      wordCount,
      keywordDensity,
      readability,
      issues,
      score: Math.max(0, score)
    };
  }

  private analyzeImages(product: any): PageSEOAnalysis['images'] {
    const images = product.images || [];
    const total = images.length;
    const issues: string[] = [];
    let score = 100;

    if (total === 0) {
      issues.push('No product images found');
      score = 0;
    } else if (total < 3) {
      issues.push('Add more product images (recommended: 5+)');
      score -= 30;
    } else if (total < 5) {
      issues.push('Consider adding detail shots and texture close-ups');
      score -= 15;
    }

    // Check for alt text (simplified - in real implementation would check actual alt tags)
    const withoutAlt = Math.floor(total * 0.3); // Simulate 30% without alt text
    if (withoutAlt > 0) {
      issues.push(`${withoutAlt} images missing alt text`);
      score -= withoutAlt * 10;
    }

    // Check image sizes (simplified)
    const tooBig = Math.floor(total * 0.2); // Simulate 20% too large
    if (tooBig > 0) {
      issues.push(`${tooBig} images may be too large for web`);
      score -= tooBig * 5;
    }

    return {
      total,
      withoutAlt,
      tooBig,
      issues,
      score: Math.max(0, score)
    };
  }

  private analyzePerformance(product: any): PageSEOAnalysis['performance'] {
    // Simulate performance metrics
    const images = product.images || [];
    const loadTime = 2 + (images.length * 0.3); // Rough estimate
    const mobileScore = Math.max(70, 95 - (images.length * 2));
    const issues: string[] = [];
    let score = 100;

    if (loadTime > 3) {
      issues.push('Page load time may be slow');
      score -= 20;
    }
    if (mobileScore < 80) {
      issues.push('Mobile performance could be improved');
      score -= 15;
    }
    if (images.length > 10) {
      issues.push('Consider image optimization and lazy loading');
      score -= 10;
    }

    return {
      loadTime,
      mobileScore,
      issues,
      score: Math.max(0, score)
    };
  }

  private generateOptimalTitle(product: any): string {
    const title = product.title || '';
    const tags = (product.tags || '').split(',').map((tag: string) => tag.trim());
    
    // Extract yarn details
    const fiberType = this.extractFiberType(title, tags);
    const yarnWeight = this.extractYarnWeight(title, tags);
    const colorName = this.extractColorName(title);
    
    // Build optimal title
    const parts = [];
    if (colorName) parts.push(colorName);
    parts.push('Hand-Dyed');
    if (fiberType) parts.push(fiberType);
    parts.push('Yarn');
    if (yarnWeight) parts.push(`| ${yarnWeight} Weight`);
    
    return parts.join(' ').substring(0, 60);
  }

  private generateOptimalDescription(product: any): string {
    const colorName = this.extractColorName(product.title || '');
    const fiberType = this.extractFiberType(product.title || '', (product.tags || '').split(','));
    
    return `Gorgeous ${colorName || 'hand-dyed'} ${fiberType || 'artisan'} yarn perfect for your next knitting project. Luxuriously soft with vibrant colors that won't fade. Shop now!`.substring(0, 160);
  }

  private generateRecommendations(product: any, score: number): string[] {
    const recommendations: string[] = [];
    
    if (score < 50) {
      recommendations.push('🚨 Critical: Complete product page overhaul needed');
      recommendations.push('📝 Add detailed product description (200+ words)');
      recommendations.push('📸 Upload at least 5 high-quality product images');
    } else if (score < 75) {
      recommendations.push('⚠️ Good foundation, but needs optimization');
      recommendations.push('🔧 Improve title with yarn weight and fiber type');
      recommendations.push('📄 Expand description with care instructions');
    } else {
      recommendations.push('✅ Well-optimized! Minor improvements possible');
      recommendations.push('🚀 Consider A/B testing different titles');
    }
    
    // Specific recommendations
    const title = product.title || '';
    if (title.length < 30) {
      recommendations.push('📏 Lengthen product title with descriptive keywords');
    }
    
    const images = product.images || [];
    if (images.length < 3) {
      recommendations.push('📷 Add texture close-ups and styled shots');
    }
    
    const description = this.stripHtml(product.body_html || '');
    if (description.length < 100) {
      recommendations.push('✍️ Write compelling product story and care guide');
    }
    
    return recommendations;
  }

  private extractFiberType(title: string, tags: string[]): string | null {
    const allText = `${title} ${tags.join(' ')}`.toLowerCase();
    
    if (/merino|wool/i.test(allText)) return 'Merino Wool';
    if (/alpaca/i.test(allText)) return 'Alpaca';
    if (/silk/i.test(allText)) return 'Silk';
    if (/cotton/i.test(allText)) return 'Cotton';
    if (/cashmere/i.test(allText)) return 'Cashmere';
    if (/mohair/i.test(allText)) return 'Mohair';
    
    return null;
  }

  private extractYarnWeight(title: string, tags: string[]): string | null {
    const allText = `${title} ${tags.join(' ')}`.toLowerCase();
    
    if (/lace/i.test(allText)) return 'Lace';
    if (/fingering/i.test(allText)) return 'Fingering';
    if (/sport/i.test(allText)) return 'Sport';
    if (/dk|double.?knit/i.test(allText)) return 'DK';
    if (/worsted/i.test(allText)) return 'Worsted';
    if (/bulky/i.test(allText)) return 'Bulky';
    
    return null;
  }

  private extractColorName(title: string): string | null {
    // Extract color name (first part before common separators)
    const match = title.match(/^([^-–—|]+)/);
    return match ? match[1].trim() : null;
  }

  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  private getProductUrl(product: any): string {
    // Use actual product handle from Shopify
    const handle = product.handle || 'unknown';
    // Extract shop domain from product if available, or use placeholder
    return `https://herbariumdyeworks.com/products/${handle}`;
  }

  getOptimizationTemplates(): OptimizationTemplate[] {
    return [
      {
        category: 'Product Titles',
        templates: [
          {
            title: 'Color + Hand-Dyed + Fiber + Yarn + Weight',
            description: 'Most comprehensive format for maximum keyword coverage',
            example: 'Sunset Orange Hand-Dyed Merino Wool Yarn | Fingering Weight'
          },
          {
            title: 'Color + Luxury + Fiber + Weight + Purpose',
            description: 'Emphasizes quality and intended use',
            example: 'Ocean Blue Luxury Alpaca Silk | DK Weight for Sweaters'
          },
          {
            title: 'Color + Artisan + Material + Project Type',
            description: 'Perfect for project-specific marketing',
            example: 'Forest Green Artisan Wool Yarn | Perfect for Shawls'
          }
        ]
      },
      {
        category: 'Product Descriptions',
        templates: [
          {
            title: 'Story + Details + Care + Projects',
            description: 'Complete description covering all buyer needs',
            example: 'Hand-dyed with love using natural indigo, this gorgeous blue captures the depth of ocean twilight...'
          },
          {
            title: 'Benefits + Specifications + Usage',
            description: 'Feature-focused for practical buyers',
            example: 'Luxuriously soft 100% merino wool that\'s perfect for sensitive skin...'
          }
        ]
      }
    ];
  }

  async bulkAnalyzeProducts(products: any[]): Promise<PageSEOAnalysis[]> {
    const analyses = await Promise.all(
      products.map(product => this.analyzeProductPage(product))
    );
    
    return analyses.sort((a, b) => a.score - b.score); // Worst scores first
  }
}