export interface SEOProgressSnapshot {
  date: string;
  overallScore: number;
  categoryScores: {
    titles: number;
    descriptions: number;
    images: number;
    structure: number;
    keywords: number;
  };
  issuesFixed: number;
  newIssues: number;
  quickWinsCompleted: number;
  metrics: {
    totalProducts: number;
    productsNeedingHelp: number;
    estimatedTrafficGain: string;
  };
}

export interface SEOImprovement {
  id: string;
  date: string;
  category: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  scoreImprovement: number;
  productCount: number;
}

export interface ProgressSummary {
  timeframe: '7d' | '30d' | '90d';
  scoreChange: number;
  trend: 'improving' | 'stable' | 'declining';
  improvementsCompleted: number;
  estimatedTrafficIncrease: number;
  nextRecommendations: string[];
}

export class SEOProgressTracker {
  private storageKey = 'seo_progress_history';
  
  saveProgressSnapshot(snapshot: SEOProgressSnapshot): void {
    const history = this.getProgressHistory();
    
    // Remove any snapshot from the same date
    const filteredHistory = history.filter((s: any) => s.date !== snapshot.date);
    
    // Add new snapshot
    filteredHistory.push(snapshot);
    
    // Keep only last 90 days
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    
    const recentHistory = filteredHistory
      .filter((s: any) => new Date(s.date) >= ninetyDaysAgo)
      .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    localStorage.setItem(this.storageKey, JSON.stringify(recentHistory));
  }

  getProgressHistory(): SEOProgressSnapshot[] {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  getCurrentSnapshot(seoScore: any): SEOProgressSnapshot {
    return {
      date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
      overallScore: seoScore.overall.score,
      categoryScores: {
        titles: seoScore.categories.titles?.score || 0,
        descriptions: seoScore.categories.descriptions?.score || 0,
        images: seoScore.categories.images?.score || 0,
        structure: seoScore.categories.structure?.score || 0,
        keywords: seoScore.categories.keywords?.score || 0,
      },
      issuesFixed: 0, // Will be calculated based on previous snapshots
      newIssues: 0,   // Will be calculated based on previous snapshots
      quickWinsCompleted: seoScore.quickWins?.filter((qw: any) => qw.completed)?.length || 0,
      metrics: {
        totalProducts: seoScore.summary.totalProducts,
        productsNeedingHelp: seoScore.summary.productsNeedingHelp,
        estimatedTrafficGain: seoScore.summary.estimatedTrafficGain,
      }
    };
  }

  getProgressSummary(timeframe: '7d' | '30d' | '90d' = '30d'): ProgressSummary {
    const history = this.getProgressHistory();
    if (history.length < 2) {
      return {
        timeframe,
        scoreChange: 0,
        trend: 'stable',
        improvementsCompleted: 0,
        estimatedTrafficIncrease: 0,
        nextRecommendations: this.getDefaultRecommendations()
      };
    }

    const cutoffDate = new Date();
    const daysToSubtract = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90;
    cutoffDate.setDate(cutoffDate.getDate() - daysToSubtract);

    const relevantHistory = history.filter((s: any) => new Date(s.date) >= cutoffDate);
    if (relevantHistory.length < 2) {
      return {
        timeframe,
        scoreChange: 0,
        trend: 'stable',
        improvementsCompleted: 0,
        estimatedTrafficIncrease: 0,
        nextRecommendations: this.getDefaultRecommendations()
      };
    }

    const earliest = relevantHistory[0];
    const latest = relevantHistory[relevantHistory.length - 1];

    const scoreChange = latest.overallScore - earliest.overallScore;
    const trend = scoreChange > 2 ? 'improving' : scoreChange < -2 ? 'declining' : 'stable';

    // Count improvements (simplified)
    const improvementsCompleted = Math.max(0, earliest.metrics.productsNeedingHelp - latest.metrics.productsNeedingHelp);

    // Estimate traffic increase based on score improvements
    const estimatedTrafficIncrease = this.calculateTrafficIncrease(scoreChange, latest.metrics.totalProducts);

    return {
      timeframe,
      scoreChange,
      trend,
      improvementsCompleted,
      estimatedTrafficIncrease,
      nextRecommendations: this.getNextRecommendations(latest, trend)
    };
  }

  getDetailedProgress(): {
    chartData: { date: string; score: number; [key: string]: any }[];
    improvements: SEOImprovement[];
    milestones: { date: string; description: string; impact: string }[];
  } {
    const history = this.getProgressHistory();
    
    const chartData = history.map((snapshot: any) => ({
      date: snapshot.date,
      score: snapshot.overallScore,
      titles: snapshot.categoryScores.titles,
      descriptions: snapshot.categoryScores.descriptions,
      images: snapshot.categoryScores.images,
      structure: snapshot.categoryScores.structure,
      keywords: snapshot.categoryScores.keywords,
    }));

    const improvements = this.extractImprovements(history);
    const milestones = this.extractMilestones(history);

    return { chartData, improvements, milestones };
  }

  private extractImprovements(history: SEOProgressSnapshot[]): SEOImprovement[] {
    const improvements: SEOImprovement[] = [];
    
    for (let i = 1; i < history.length; i++) {
      const previous = history[i - 1];
      const current = history[i];
      
      // Check each category for improvements
      Object.entries(current.categoryScores).forEach(([category, score]) => {
        const prevScore = previous.categoryScores[category as keyof typeof previous.categoryScores];
        const improvement = score - prevScore;
        
        if (improvement >= 5) { // Significant improvement threshold
          improvements.push({
            id: `${current.date}-${category}`,
            date: current.date,
            category: this.getCategoryDisplayName(category),
            description: this.getImprovementDescription(category, improvement),
            impact: improvement >= 15 ? 'high' : improvement >= 10 ? 'medium' : 'low',
            scoreImprovement: improvement,
            productCount: Math.round(current.metrics.totalProducts * (improvement / 100))
          });
        }
      });
    }

    return improvements.slice(-10); // Return last 10 improvements
  }

  private extractMilestones(history: SEOProgressSnapshot[]): { date: string; description: string; impact: string }[] {
    const milestones = [];
    
    for (const snapshot of history) {
      if (snapshot.overallScore >= 90) {
        milestones.push({
          date: snapshot.date,
          description: '🏆 Achieved Excellent SEO Score (90+)',
          impact: 'high'
        });
      } else if (snapshot.overallScore >= 80) {
        milestones.push({
          date: snapshot.date,
          description: '⭐ Reached Good SEO Score (80+)',
          impact: 'medium'
        });
      }
      
      if (snapshot.metrics.productsNeedingHelp === 0) {
        milestones.push({
          date: snapshot.date,
          description: '✨ All products now have good SEO!',
          impact: 'high'
        });
      }
    }

    return milestones.slice(-5); // Return last 5 milestones
  }

  private calculateTrafficIncrease(scoreChange: number, totalProducts: number): number {
    // Rough estimate: each 10 point score increase = ~5% traffic increase per product
    const trafficIncreasePerProduct = (scoreChange / 10) * 0.05;
    return Math.round(totalProducts * trafficIncreasePerProduct * 100); // Percentage
  }

  private getCategoryDisplayName(category: string): string {
    const names = {
      titles: 'Product Titles',
      descriptions: 'Product Descriptions', 
      images: 'Product Images',
      structure: 'Site Structure',
      keywords: 'Keywords & Tags'
    };
    return names[category as keyof typeof names] || category;
  }

  private getImprovementDescription(category: string, improvement: number): string {
    const descriptions = {
      titles: `Improved ${Math.round(improvement)}% of product titles with better keywords`,
      descriptions: `Enhanced product descriptions for better search visibility`, 
      images: `Added alt text and optimized product images`,
      structure: `Improved site organization and navigation`,
      keywords: `Added relevant tags and optimized keyword usage`
    };
    return descriptions[category as keyof typeof descriptions] || `Improved ${category} by ${improvement} points`;
  }

  private getDefaultRecommendations(): string[] {
    return [
      'Start with SEO Health Dashboard to identify quick wins',
      'Focus on products with the lowest SEO scores first',
      'Add missing alt text to product images',
      'Expand short product descriptions with care instructions'
    ];
  }

  private getNextRecommendations(latest: SEOProgressSnapshot, trend: string): string[] {
    const recommendations: string[] = [];
    
    if (trend === 'declining') {
      recommendations.push('🚨 SEO scores are declining - review recent changes');
      recommendations.push('Check if any products were modified recently');
    } else if (trend === 'stable') {
      recommendations.push('📈 Maintain momentum - focus on remaining issues');
    } else {
      recommendations.push('🎉 Great progress! Keep up the excellent work');
    }
    
    // Category-specific recommendations
    const scores = latest.categoryScores;
    const sortedCategories = Object.entries(scores)
      .sort(([,a], [,b]) => a - b)
      .slice(0, 2); // Lowest 2 scores
    
    sortedCategories.forEach(([category, score]) => {
      if (score < 70) {
        recommendations.push(`Focus on ${this.getCategoryDisplayName(category)} (current score: ${score}%)`);
      }
    });

    if (latest.metrics.productsNeedingHelp > 50) {
      recommendations.push('Use bulk optimization tools for faster improvements');
    }

    return recommendations.slice(0, 5); // Max 5 recommendations
  }

  // Method to mark quick wins as completed
  markQuickWinCompleted(quickWinId: string): void {
    // In a real implementation, this would update the stored quick wins status
    console.log(`Quick win ${quickWinId} marked as completed`);
  }

  // Method to simulate improvements (for demo purposes)
  simulateImprovement(category: string, improvement: number): void {
    const history = this.getProgressHistory();
    if (history.length === 0) return;
    
    const latest = { ...history[history.length - 1] };
    latest.date = new Date().toISOString().split('T')[0];
    latest.categoryScores[category as keyof typeof latest.categoryScores] += improvement;
    latest.overallScore = Object.values(latest.categoryScores).reduce((sum: any, score: any) => sum + score, 0) / 5;
    
    this.saveProgressSnapshot(latest);
  }
}