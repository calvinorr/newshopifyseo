'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Lightbulb,
  TrendingUp,
  Search,
  DollarSign,
  Users,
  Settings,
  Zap,
  Target,
  Clock,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Package,
  Megaphone,
  AlertCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { aiRecommendationEngine, type AIRecommendation, type RecommendationSet } from '@/lib/ai-recommendations';
import { useAnalyticsStore } from '@/lib/store';

export function AIRecommendationsDashboard() {
  const [recommendations, setRecommendations] = useState<RecommendationSet | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedRecs, setExpandedRecs] = useState<Set<string>>(new Set());
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { analyticsData } = useAnalyticsStore();

  useEffect(() => {
    if (analyticsData) {
      generateRecommendations();
    }
  }, [analyticsData]);

  const generateRecommendations = async () => {
    if (!analyticsData) return;
    
    setLoading(true);
    try {
      const recs = await aiRecommendationEngine.generateRecommendations(analyticsData);
      setRecommendations(recs);
    } catch (error) {
      console.error('Failed to generate recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedRecs);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRecs(newExpanded);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'product': return <Package className="h-4 w-4" />;
      case 'marketing': return <Megaphone className="h-4 w-4" />;
      case 'seo': return <Search className="h-4 w-4" />;
      case 'pricing': return <DollarSign className="h-4 w-4" />;
      case 'customer': return <Users className="h-4 w-4" />;
      case 'operations': return <Settings className="h-4 w-4" />;
      default: return <Lightbulb className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'product': return 'bg-purple-100 text-purple-800';
      case 'marketing': return 'bg-pink-100 text-pink-800';
      case 'seo': return 'bg-green-100 text-green-800';
      case 'pricing': return 'bg-yellow-100 text-yellow-800';
      case 'customer': return 'bg-blue-100 text-blue-800';
      case 'operations': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-50 text-green-700 border-green-200';
      case 'medium': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'hard': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getConfidenceIcon = (confidence: string) => {
    switch (confidence) {
      case 'high': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'medium': return <Target className="h-4 w-4 text-yellow-500" />;
      case 'low': return <AlertCircle className="h-4 w-4 text-gray-400" />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-48 bg-gray-200 rounded-lg"></div>
            <div className="h-48 bg-gray-200 rounded-lg"></div>
            <div className="h-48 bg-gray-200 rounded-lg"></div>
            <div className="h-48 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!recommendations) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>No recommendations available</AlertTitle>
        <AlertDescription>
          Unable to generate recommendations. Please ensure you have analytics data available.
        </AlertDescription>
      </Alert>
    );
  }

  const renderRecommendation = (rec: AIRecommendation, isQuickWin: boolean = false) => (
    <Card key={rec.id} className={`${getDifficultyColor(rec.implementation.difficulty)} border`}>
      <CardHeader 
        className="cursor-pointer"
        onClick={() => toggleExpanded(rec.id)}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge className={getCategoryColor(rec.category)}>
                <span className="flex items-center gap-1">
                  {getCategoryIcon(rec.category)}
                  {rec.category}
                </span>
              </Badge>
              {isQuickWin && (
                <Badge className="bg-gradient-to-r from-yellow-100 to-orange-100 text-orange-800 border-orange-200">
                  <Zap className="h-3 w-3 mr-1" />
                  Quick Win
                </Badge>
              )}
              <Badge variant="outline" className="ml-auto">
                Priority {rec.priority}
              </Badge>
            </div>
            <CardTitle className="text-lg">{rec.title}</CardTitle>
            <CardDescription className="mt-1">{rec.description}</CardDescription>
          </div>
          <div className="ml-4">
            {expandedRecs.has(rec.id) ? 
              <ChevronUp className="h-5 w-5 text-gray-400" /> : 
              <ChevronDown className="h-5 w-5 text-gray-400" />
            }
          </div>
        </div>

        {/* Quick Info Bar */}
        <div className="flex items-center gap-4 mt-3 text-sm">
          <div className="flex items-center gap-1">
            {getConfidenceIcon(rec.impact.confidence)}
            <span className="text-gray-600">{rec.impact.confidence} confidence</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-gray-400" />
            <span className="text-gray-600">{rec.impact.timeframe}</span>
          </div>
          <div className="flex items-center gap-1">
            <TrendingUp className="h-3 w-3 text-green-500" />
            <span className="font-medium text-green-700">{rec.impact.expectedValue}</span>
          </div>
        </div>
      </CardHeader>

      {expandedRecs.has(rec.id) && (
        <CardContent>
          {/* Reason Section */}
          <div className="bg-blue-50 rounded-lg p-4 mb-4">
            <h4 className="font-semibold text-blue-900 mb-2">Why This Matters</h4>
            <p className="text-blue-700 text-sm">{rec.reason}</p>
          </div>

          {/* Implementation Steps */}
          <div className="mb-4">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <Target className="h-4 w-4" />
              Implementation Steps
              <Badge variant="outline" className="ml-2">
                {rec.implementation.timeRequired}
              </Badge>
            </h4>
            <ol className="space-y-2">
              {rec.implementation.steps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <span className="flex items-center justify-center h-5 w-5 rounded-full bg-purple-100 text-purple-700 text-xs font-bold mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-gray-700">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Resources Needed */}
          <div className="mb-4">
            <h4 className="font-semibold mb-2">Resources Needed</h4>
            <div className="flex flex-wrap gap-2">
              {rec.implementation.resources.map((resource, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                  {resource}
                </Badge>
              ))}
            </div>
          </div>

          {/* Data Points */}
          {rec.dataPoints.length > 0 && (
            <div className="border-t pt-4">
              <h4 className="font-semibold mb-2 text-sm">Supporting Data</h4>
              <div className="flex flex-wrap gap-2">
                {rec.dataPoints.map((point, idx) => (
                  <span key={idx} className="text-xs bg-gray-100 px-2 py-1 rounded">
                    {point}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="mt-4 flex gap-2">
            <Button size="sm">
              Start Implementation
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
            <Button size="sm" variant="outline">
              Learn More
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-purple-500" />
                AI-Powered Recommendations
              </CardTitle>
              <CardDescription>
                Personalized insights to grow your business based on your data
              </CardDescription>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-purple-700">
                {recommendations.totalRecommendations}
              </p>
              <p className="text-sm text-gray-600">Total Recommendations</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Quick Wins Section */}
      {recommendations.quickWins.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Quick Wins - Easy Impact
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.quickWins.slice(0, 4).map(rec => renderRecommendation(rec, true))}
          </div>
        </div>
      )}

      {/* Category Tabs */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-7">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="product">
            <Package className="h-4 w-4 mr-1" />
            Product
          </TabsTrigger>
          <TabsTrigger value="marketing">
            <Megaphone className="h-4 w-4 mr-1" />
            Marketing
          </TabsTrigger>
          <TabsTrigger value="seo">
            <Search className="h-4 w-4 mr-1" />
            SEO
          </TabsTrigger>
          <TabsTrigger value="pricing">
            <DollarSign className="h-4 w-4 mr-1" />
            Pricing
          </TabsTrigger>
          <TabsTrigger value="customer">
            <Users className="h-4 w-4 mr-1" />
            Customer
          </TabsTrigger>
          <TabsTrigger value="operations">
            <Settings className="h-4 w-4 mr-1" />
            Operations
          </TabsTrigger>
        </TabsList>

        {/* All Recommendations */}
        <TabsContent value="all" className="space-y-4">
          <h3 className="text-lg font-semibold">Top Priority Recommendations</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.topPriorities.map(rec => renderRecommendation(rec))}
          </div>
        </TabsContent>

        {/* Product Recommendations */}
        <TabsContent value="product" className="space-y-4">
          <h3 className="text-lg font-semibold">Product Recommendations</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.categories.product.map(rec => renderRecommendation(rec))}
            {recommendations.categories.product.length === 0 && (
              <Alert>
                <AlertDescription>No product recommendations at this time.</AlertDescription>
              </Alert>
            )}
          </div>
        </TabsContent>

        {/* Marketing Recommendations */}
        <TabsContent value="marketing" className="space-y-4">
          <h3 className="text-lg font-semibold">Marketing Recommendations</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.categories.marketing.map(rec => renderRecommendation(rec))}
            {recommendations.categories.marketing.length === 0 && (
              <Alert>
                <AlertDescription>No marketing recommendations at this time.</AlertDescription>
              </Alert>
            )}
          </div>
        </TabsContent>

        {/* SEO Recommendations */}
        <TabsContent value="seo" className="space-y-4">
          <h3 className="text-lg font-semibold">SEO Recommendations</h3>
          <Alert className="mb-4 border-green-200 bg-green-50">
            <Search className="h-4 w-4" />
            <AlertTitle>SEO is Free Traffic!</AlertTitle>
            <AlertDescription>
              These recommendations will help you get more visitors from Google without paying for ads.
            </AlertDescription>
          </Alert>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.categories.seo.map(rec => renderRecommendation(rec))}
          </div>
        </TabsContent>

        {/* Pricing Recommendations */}
        <TabsContent value="pricing" className="space-y-4">
          <h3 className="text-lg font-semibold">Pricing Recommendations</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.categories.pricing.map(rec => renderRecommendation(rec))}
            {recommendations.categories.pricing.length === 0 && (
              <Alert>
                <AlertDescription>No pricing recommendations at this time.</AlertDescription>
              </Alert>
            )}
          </div>
        </TabsContent>

        {/* Customer Recommendations */}
        <TabsContent value="customer" className="space-y-4">
          <h3 className="text-lg font-semibold">Customer Recommendations</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.categories.customer.map(rec => renderRecommendation(rec))}
            {recommendations.categories.customer.length === 0 && (
              <Alert>
                <AlertDescription>No customer recommendations at this time.</AlertDescription>
              </Alert>
            )}
          </div>
        </TabsContent>

        {/* Operations Recommendations */}
        <TabsContent value="operations" className="space-y-4">
          <h3 className="text-lg font-semibold">Operations Recommendations</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.categories.operations.map(rec => renderRecommendation(rec))}
            {recommendations.categories.operations.length === 0 && (
              <Alert>
                <AlertDescription>No operations recommendations at this time.</AlertDescription>
              </Alert>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}