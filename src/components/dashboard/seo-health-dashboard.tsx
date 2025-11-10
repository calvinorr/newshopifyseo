'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Search,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Lightbulb,
  Target,
  Zap,
  FileText,
  Image,
  Tag,
  BarChart3,
  ArrowUp,
  ArrowDown,
  Minus,
  RefreshCw
} from 'lucide-react';
import { seoHealthChecker, type SEOHealthScore } from '@/lib/seo-health-checker';
import { SEOProgressTracker } from '@/lib/seo-progress-tracker';
import { useAnalyticsStore } from '@/lib/store';

export function SEOHealthDashboard() {
  const [seoScore, setSeoScore] = useState<SEOHealthScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [celebrationMessage, setCelebrationMessage] = useState<string | null>(null);
  const [completedQuickWins, setCompletedQuickWins] = useState<Set<string>>(new Set());
  const { analyticsData, shopifyConfig } = useAnalyticsStore();
  
  const progressTracker = new SEOProgressTracker();

  useEffect(() => {
    if (analyticsData?.products) {
      analyzeSEOHealth();
    }
  }, [analyticsData]);

  const analyzeSEOHealth = async () => {
    if (!analyticsData?.products) return;
    
    setLoading(true);
    try {
      const score = await seoHealthChecker.analyzeSEOHealth(analyticsData.products);
      setSeoScore(score);
      
      // Save progress snapshot
      const snapshot = progressTracker.getCurrentSnapshot(score);
      progressTracker.saveProgressSnapshot(snapshot);
    } catch (error) {
      console.error('SEO analysis failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrafficLightColor = (color: 'red' | 'yellow' | 'green') => {
    switch (color) {
      case 'red': return 'bg-red-500';
      case 'yellow': return 'bg-yellow-500';
      case 'green': return 'bg-green-500';
      default: return 'bg-gray-400';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'excellent': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'good': return <CheckCircle className="h-5 w-5 text-green-400" />;
      case 'needs-work': return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'critical': return <AlertTriangle className="h-5 w-5 text-red-500" />;
      default: return null;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'titles': return <FileText className="h-5 w-5" />;
      case 'descriptions': return <FileText className="h-5 w-5" />;
      case 'images': return <Image className="h-5 w-5" />;
      case 'structure': return <BarChart3 className="h-5 w-5" />;
      case 'keywords': return <Tag className="h-5 w-5" />;
      default: return <Search className="h-5 w-5" />;
    }
  };

  const getCategoryName = (category: string) => {
    switch (category) {
      case 'titles': return 'Product Titles';
      case 'descriptions': return 'Descriptions';
      case 'images': return 'Images & Photos';
      case 'structure': return 'Site Structure';
      case 'keywords': return 'Tags & Keywords';
      default: return category;
    }
  };

  const getPlainEnglishExplanation = (category: string, score: number) => {
    const explanations = {
      titles: score >= 75 
        ? "Your product titles are doing well! They include good keywords that help people find your products."
        : score >= 50
        ? "Your product titles need some work. Adding key search terms like 'hand-dyed yarn' will help more people find your products."
        : "Your product titles need immediate attention. Many are too short or missing important keywords that customers search for.",
      
      descriptions: score >= 75
        ? "Great! Your product descriptions give customers the details they need and help with Google rankings."
        : score >= 50
        ? "Your descriptions could be more detailed. Adding care instructions and project ideas will help customers and search engines."
        : "Most descriptions are too short. Longer, detailed descriptions help customers decide to buy and improve Google rankings.",
      
      images: score >= 75
        ? "Excellent! You have good product photos that show your yarns clearly."
        : score >= 50
        ? "You need more photos per product. Multiple angles and texture shots help customers see quality."
        : "Critical: Many products are missing photos or don't have enough images. This hurts sales and search rankings.",
      
      structure: score >= 75
        ? "Your products are well organized with proper categories and URLs."
        : score >= 50
        ? "Some products need better organization. Proper categories help customers browse and find products."
        : "Your product organization needs work. Missing categories make it hard for customers to find what they want.",
      
      keywords: score >= 75
        ? "Good use of tags! Your products are tagged well for discoverability."
        : score >= 50
        ? "Add more relevant tags to help customers find products through site search and filters."
        : "Many products are missing important tags. This makes them harder to find in your store and on Google."
    };
    
    return explanations[category as keyof typeof explanations] || "Analysis unavailable.";
  };

  const markQuickWinCompleted = (quickWinIndex: number, quickWin: any) => {
    const quickWinId = `${quickWin.title}-${quickWinIndex}`;
    const newCompleted = new Set(completedQuickWins);
    newCompleted.add(quickWinId);
    setCompletedQuickWins(newCompleted);
    
    // Show celebration message
    const celebrations = [
      `🎉 Awesome! You completed "${quickWin.title}" - expect ${quickWin.expectedGain} traffic boost!`,
      `🚀 Well done! "${quickWin.title}" is fixed - that's ${quickWin.affectedProducts} products improved!`,
      `⭐ Great work! "${quickWin.title}" completed - you're becoming an SEO pro!`,
      `🌟 Fantastic! "${quickWin.title}" done - ${quickWin.expectedGain} more traffic coming your way!`,
      `🎯 Perfect! "${quickWin.title}" finished - your products will rank higher now!`
    ];
    
    const randomCelebration = celebrations[Math.floor(Math.random() * celebrations.length)];
    setCelebrationMessage(randomCelebration);
    
    // Hide celebration after 5 seconds
    setTimeout(() => setCelebrationMessage(null), 5000);
    
    // Track in progress
    progressTracker.markQuickWinCompleted(quickWinId);
  };

  const isQuickWinCompleted = (quickWinIndex: number, quickWin: any) => {
    const quickWinId = `${quickWin.title}-${quickWinIndex}`;
    return completedQuickWins.has(quickWinId);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="h-48 bg-gray-200 rounded-lg"></div>
            <div className="h-48 bg-gray-200 rounded-lg"></div>
            <div className="h-48 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!seoScore) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>No SEO Data Available</AlertTitle>
        <AlertDescription>
          Connect your Shopify store to see your SEO health dashboard.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Celebration Alert */}
      {celebrationMessage && (
        <Alert className="border-green-400 bg-green-50 animate-pulse">
          <CheckCircle className="h-5 w-5 text-green-600" />
          <AlertTitle className="text-green-800">🎉 SEO Win Completed!</AlertTitle>
          <AlertDescription className="text-green-700">
            {celebrationMessage}
          </AlertDescription>
        </Alert>
      )}

      {/* Header with Overall Score */}
      <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <Search className="h-6 w-6 text-blue-500" />
                SEO Health Dashboard
              </CardTitle>
              <CardDescription>
                Plain English SEO analysis for your store
              </CardDescription>
            </div>
            <div className="text-center">
              {/* Traffic Light Display */}
              <div className="flex items-center gap-2 mb-2">
                <div className={`h-4 w-4 rounded-full ${getTrafficLightColor(seoScore.overall.color)}`}></div>
                <span className="text-lg font-medium capitalize">{seoScore.overall.status}</span>
              </div>
              <p className="text-3xl font-bold text-gray-800">{seoScore.overall.score}%</p>
              <p className="text-sm text-gray-600">Overall SEO Score</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <FileText className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <p className="text-2xl font-bold">{seoScore.summary.totalProducts}</p>
            <p className="text-sm text-gray-600">Total Products</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-orange-500" />
            <p className="text-2xl font-bold">{seoScore.summary.productsNeedingHelp}</p>
            <p className="text-sm text-gray-600">Need Attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <p className="text-lg font-bold">{seoScore.summary.estimatedTrafficGain}</p>
            <p className="text-sm text-gray-600">Potential Traffic Gain</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="h-8 w-8 mx-auto mb-2 text-purple-500" />
            <p className="text-lg font-bold">{seoScore.summary.timeToFix}</p>
            <p className="text-sm text-gray-600">Time to Fix Issues</p>
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown */}
      <div>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          SEO Category Breakdown
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(seoScore.categories).map(([category, data]) => (
            <Card 
              key={category}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedCategory === category ? 'ring-2 ring-blue-400' : ''
              }`}
              onClick={() => setSelectedCategory(selectedCategory === category ? null : category)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getCategoryIcon(category)}
                    <CardTitle className="text-sm">{getCategoryName(category)}</CardTitle>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`h-3 w-3 rounded-full ${getTrafficLightColor(data.color)}`}></div>
                    {getStatusIcon(data.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">{data.score}%</span>
                    <Badge variant="outline">
                      {data.affectedProducts} products
                    </Badge>
                  </div>
                  <Progress value={data.score} className="h-2" />
                  
                  {/* Plain English Explanation */}
                  <div className="bg-blue-50 rounded p-2">
                    <p className="text-xs text-blue-700">
                      {getPlainEnglishExplanation(category, data.score)}
                    </p>
                  </div>

                  {/* Issues (collapsed by default) */}
                  {selectedCategory === category && (
                    <div className="space-y-2 pt-2 border-t">
                      {data.issues.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-red-700 mb-1">Issues:</p>
                          <ul className="text-xs text-red-600 space-y-0.5">
                            {data.issues.map((issue, idx) => (
                              <li key={idx}>• {issue}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      {data.improvements.length > 0 && (
                        <div>
                          <p className="text-xs font-medium text-green-700 mb-1">How to improve:</p>
                          <ul className="text-xs text-green-600 space-y-0.5">
                            {data.improvements.map((improvement, idx) => (
                              <li key={idx}>• {improvement}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Wins */}
      {seoScore.quickWins.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Quick Wins - Easy Fixes with Big Impact
          </h3>
          <div className="space-y-3">
            {seoScore.quickWins.slice(0, 3).map((quickWin, idx) => {
              const isCompleted = isQuickWinCompleted(idx, quickWin);
              return (
                <Card key={idx} className={`border-l-4 ${
                  isCompleted ? 'border-green-400 bg-green-50' : 'border-yellow-400'
                }`}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className={`font-medium flex items-center gap-2 ${
                          isCompleted ? 'text-green-700 line-through' : ''
                        }`}>
                          {isCompleted ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <Target className="h-4 w-4" />
                          )}
                          {quickWin.title}
                          {isCompleted && <span className="text-green-600 text-xs ml-2">✅ COMPLETED!</span>}
                        </h4>
                        <p className={`text-sm mt-1 ${
                          isCompleted ? 'text-green-600' : 'text-gray-600'
                        }`}>{quickWin.description}</p>
                      </div>
                      <div className="text-right">
                        <Badge className={
                          isCompleted ? 'bg-green-100 text-green-800' :
                          quickWin.impact === 'high' ? 'bg-green-100 text-green-800' :
                          quickWin.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }>
                          {isCompleted ? 'completed' : `${quickWin.impact} impact`}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Affected Products</p>
                        <p className="font-medium">{quickWin.affectedProducts}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Time Required</p>
                        <p className="font-medium">{quickWin.timeRequired}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Expected Gain</p>
                        <p className="font-medium text-green-600">{quickWin.expectedGain}</p>
                      </div>
                    </div>
                    
                    <div className={`mt-3 p-2 rounded ${
                      isCompleted ? 'bg-green-100' : 'bg-green-50'
                    }`}>
                      <p className={`text-sm ${
                        isCompleted ? 'text-green-900' : 'text-green-800'
                      }`}>
                        <strong>Action:</strong> {quickWin.action}
                      </p>
                    </div>
                    
                    {!isCompleted && (
                      <div className="mt-3 flex justify-end">
                        <Button 
                          onClick={() => markQuickWinCompleted(idx, quickWin)}
                          size="sm"
                          className="bg-yellow-500 hover:bg-yellow-600"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Mark as Completed
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Refresh Button */}
      <div className="flex justify-center">
        <Button onClick={analyzeSEOHealth} disabled={loading} variant="outline">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh SEO Analysis
        </Button>
      </div>
    </div>
  );
}