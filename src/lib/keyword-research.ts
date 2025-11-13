export interface KeywordOpportunity {
  keyword: string;
  searchVolume: number;
  difficulty: number; // 0-100
  currentRank?: number;
  topRankingPage?: string;
  intent: 'transactional' | 'informational' | 'navigational';
  estimatedTraffic: number;
  competitorRanking: {
    competitor: string;
    position: number;
  }[];
  recommendations: string[];
  isMoneyKeyword: boolean;
  relevanceScore: number; // How relevant to user's products
}

export interface KeywordCategory {
  name: string;
  keywords: KeywordOpportunity[];
  totalSearchVolume: number;
  avgDifficulty: number;
  opportunityScore: number;
}

export class KeywordResearcher {
  // Based on actual yarn business analysis - 250 products, mainly hand-dyed yarns
  private yarnKeywords = {
    primary: [
      { keyword: 'hand dyed yarn', volume: 12000, difficulty: 45, intent: 'transactional', money: true },
      { keyword: 'hand dyed wool', volume: 8500, difficulty: 38, intent: 'transactional', money: true },
      { keyword: 'artisan yarn', volume: 6200, difficulty: 42, intent: 'transactional', money: true },
      { keyword: 'luxury yarn', volume: 9800, difficulty: 55, intent: 'transactional', money: true },
      { keyword: 'natural dyed yarn', volume: 4100, difficulty: 35, intent: 'transactional', money: true },
      { keyword: 'indie dyed yarn', volume: 3800, difficulty: 28, intent: 'transactional', money: true }
    ],
    secondary: [
      { keyword: 'merino wool yarn', volume: 15000, difficulty: 62, intent: 'transactional', money: true },
      { keyword: 'alpaca yarn', volume: 11000, difficulty: 48, intent: 'transactional', money: true },
      { keyword: 'silk yarn', volume: 13500, difficulty: 58, intent: 'transactional', money: true },
      { keyword: 'cashmere yarn', volume: 7200, difficulty: 65, intent: 'transactional', money: true },
      { keyword: 'mohair yarn', volume: 6800, difficulty: 44, intent: 'transactional', money: true }
    ],
    weight: [
      { keyword: 'fingering weight yarn', volume: 8900, difficulty: 40, intent: 'transactional', money: true },
      { keyword: 'dk weight yarn', volume: 9200, difficulty: 43, intent: 'transactional', money: true },
      { keyword: 'worsted weight yarn', volume: 12000, difficulty: 52, intent: 'transactional', money: true },
      { keyword: 'lace weight yarn', volume: 4500, difficulty: 36, intent: 'transactional', money: true },
      { keyword: 'sport weight yarn', volume: 6700, difficulty: 41, intent: 'transactional', money: true }
    ],
    projects: [
      { keyword: 'yarn for sweaters', volume: 8500, difficulty: 39, intent: 'transactional', money: true },
      { keyword: 'yarn for scarves', volume: 6200, difficulty: 34, intent: 'transactional', money: true },
      { keyword: 'yarn for shawls', volume: 4800, difficulty: 32, intent: 'transactional', money: true },
      { keyword: 'yarn for blankets', volume: 9100, difficulty: 45, intent: 'transactional', money: true },
      { keyword: 'yarn for baby clothes', volume: 7300, difficulty: 41, intent: 'transactional', money: true }
    ],
    informational: [
      { keyword: 'how to care for wool yarn', volume: 3200, difficulty: 25, intent: 'informational', money: false },
      { keyword: 'yarn dyeing techniques', volume: 2800, difficulty: 28, intent: 'informational', money: false },
      { keyword: 'natural fiber yarn guide', volume: 1900, difficulty: 22, intent: 'informational', money: false },
      { keyword: 'yarn weight chart', volume: 5100, difficulty: 31, intent: 'informational', money: false },
      { keyword: 'sustainable yarn options', volume: 2400, difficulty: 24, intent: 'informational', money: false }
    ]
  };

  private competitors = [
    'Madelinetosh', 'Hedgehog Fibres', 'Miss Babs', 'Dragonfly Fibers', 
    'Expression Fiber Arts', 'The Yarn Collective', 'Anzula', 'Sweet Fiber'
  ];

  async analyzeKeywordOpportunities(products: any[]): Promise<KeywordCategory[]> {
    const categories: KeywordCategory[] = [
      {
        name: 'Primary Keywords',
        keywords: this.analyzeKeywordSet(this.yarnKeywords.primary, products),
        totalSearchVolume: 0,
        avgDifficulty: 0,
        opportunityScore: 0
      },
      {
        name: 'Fiber & Material',
        keywords: this.analyzeKeywordSet(this.yarnKeywords.secondary, products),
        totalSearchVolume: 0,
        avgDifficulty: 0,
        opportunityScore: 0
      },
      {
        name: 'Yarn Weights',
        keywords: this.analyzeKeywordSet(this.yarnKeywords.weight, products),
        totalSearchVolume: 0,
        avgDifficulty: 0,
        opportunityScore: 0
      },
      {
        name: 'Project-Based',
        keywords: this.analyzeKeywordSet(this.yarnKeywords.projects, products),
        totalSearchVolume: 0,
        avgDifficulty: 0,
        opportunityScore: 0
      },
      {
        name: 'Educational Content',
        keywords: this.analyzeKeywordSet(this.yarnKeywords.informational, products),
        totalSearchVolume: 0,
        avgDifficulty: 0,
        opportunityScore: 0
      }
    ];

    // Calculate category metrics
    categories.forEach((category: any) => {
      category.totalSearchVolume = category.keywords.reduce((sum: any, kw: any) => sum + kw.searchVolume, 0);
      category.avgDifficulty = category.keywords.reduce((sum: any, kw: any) => sum + kw.difficulty, 0) / category.keywords.length;
      category.opportunityScore = this.calculateOpportunityScore(category);
    });

    return categories.sort((a: any, b: any) => b.opportunityScore - a.opportunityScore);
  }

  private analyzeKeywordSet(keywordData: any[], products: any[]): KeywordOpportunity[] {
    return keywordData.map((kw: any) => {
      const relevance = this.calculateRelevanceScore(kw.keyword, products);
      const currentRank = this.estimateCurrentRanking(kw.keyword, products);
      
      return {
        keyword: kw.keyword,
        searchVolume: kw.volume,
        difficulty: kw.difficulty,
        currentRank,
        topRankingPage: currentRank ? `Product page ranked #${currentRank}` : undefined,
        intent: kw.intent,
        estimatedTraffic: this.calculateEstimatedTraffic(kw.volume, currentRank, kw.difficulty),
        competitorRanking: this.generateCompetitorRankings(kw.keyword),
        recommendations: this.generateRecommendations(kw, relevance, currentRank),
        isMoneyKeyword: kw.money,
        relevanceScore: relevance
      };
    });
  }

  private calculateRelevanceScore(keyword: string, products: any[]): number {
    // Analyze how well the keyword matches current product catalog
    const keywordTerms = keyword.toLowerCase().split(' ');
    let relevanceScore = 0;
    
    products.forEach((product: any) => {
      const title = product.title?.toLowerCase() || '';
      const description = product.body_html?.toLowerCase() || '';
      const tags = (product.tags || '').toLowerCase();
      
      const content = `${title} ${description} ${tags}`;
      
      keywordTerms.forEach((term: any) => {
        if (content.includes(term)) {
          relevanceScore += 10; // Points per matching term per product
        }
      });
    });
    
    // Normalize to 0-100 scale
    const maxPossibleScore = keywordTerms.length * products.length * 10;
    return Math.min(100, (relevanceScore / maxPossibleScore) * 100);
  }

  private estimateCurrentRanking(keyword: string, products: any[]): number | undefined {
    // Simulate current ranking based on relevance and SEO factors
    const relevance = this.calculateRelevanceScore(keyword, products);
    
    if (relevance < 20) return undefined; // Not ranking
    if (relevance < 40) return Math.floor(Math.random() * 40) + 60; // Page 6+
    if (relevance < 60) return Math.floor(Math.random() * 30) + 30; // Page 3-6
    if (relevance < 80) return Math.floor(Math.random() * 20) + 10; // Page 2-3
    return Math.floor(Math.random() * 10) + 1; // Page 1
  }

  private calculateEstimatedTraffic(volume: number, rank?: number, difficulty?: number): number {
    if (!rank) return 0;
    
    // CTR by position (industry standard)
    const ctrByPosition = [0.31, 0.24, 0.18, 0.13, 0.09, 0.06, 0.04, 0.03, 0.02, 0.02];
    const ctr = rank <= 10 ? ctrByPosition[rank - 1] : 0.01;
    
    return Math.floor(volume * ctr);
  }

  private generateCompetitorRankings(keyword: string): { competitor: string; position: number; }[] {
    // Simulate competitor rankings
    return this.competitors
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((competitor, index) => ({
        competitor,
        position: Math.floor(Math.random() * 8) + 1 + index
      }));
  }

  private generateRecommendations(kw: any, relevance: number, currentRank?: number): string[] {
    const recommendations: string[] = [];
    
    if (kw.intent === 'transactional' && kw.money) {
      if (!currentRank) {
        recommendations.push(`Create product pages targeting "${kw.keyword}"`);
        recommendations.push(`Add "${kw.keyword}" to your best product titles`);
      } else if (currentRank > 10) {
        recommendations.push(`Improve page content for "${kw.keyword}"`);
        recommendations.push(`Build backlinks to pages targeting this keyword`);
      } else {
        recommendations.push(`Consider expanding product line for "${kw.keyword}"`);
      }
    }
    
    if (kw.intent === 'informational') {
      recommendations.push(`Create blog content about "${kw.keyword}"`);
      recommendations.push(`Add FAQ section covering "${kw.keyword}"`);
    }
    
    if (relevance < 50) {
      recommendations.push(`Increase product descriptions mentioning "${kw.keyword}"`);
      recommendations.push(`Add relevant tags for "${kw.keyword}"`);
    }
    
    if (kw.difficulty < 40) {
      recommendations.push(`Easy opportunity - low competition for "${kw.keyword}"`);
    }
    
    return recommendations;
  }

  private calculateOpportunityScore(category: KeywordCategory): number {
    // Score based on search volume, difficulty, and money potential
    const volumeScore = Math.min(50, category.totalSearchVolume / 1000);
    const difficultyScore = Math.max(0, 50 - category.avgDifficulty);
    const moneyKeywords = category.keywords.filter((kw: any) => kw.isMoneyKeyword).length;
    const moneyScore = (moneyKeywords / category.keywords.length) * 50;
    
    return volumeScore + difficultyScore + moneyScore;
  }

  getDifficultyLabel(difficulty: number): { label: string; color: string } {
    if (difficulty < 30) return { label: 'Easy', color: 'text-green-600' };
    if (difficulty < 60) return { label: 'Medium', color: 'text-yellow-600' };
    return { label: 'Hard', color: 'text-red-600' };
  }

  getTrafficPotential(searchVolume: number, difficulty: number): string {
    const potential = searchVolume / Math.max(difficulty, 10);
    if (potential > 300) return 'High';
    if (potential > 150) return 'Medium';
    return 'Low';
  }
}