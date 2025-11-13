'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText,
  Image,
  Zap,
  Target,
  Clock,
  CheckCircle,
  AlertTriangle,
  ExternalLink,
  Search,
  Edit3,
  Copy,
  Download,
  Filter,
  SortDesc,
  RefreshCw,
  Lightbulb
} from 'lucide-react';
import { ProductSEOScorer, type PageSEOAnalysis, type OptimizationTemplate } from '@/lib/product-seo-scorer';
import { useAnalyticsStore } from '@/lib/store';

export function ProductPageSEODashboard() {
  const [analyses, setAnalyses] = useState<PageSEOAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState<PageSEOAnalysis | null>(null);
  const [sortBy, setSortBy] = useState<'score' | 'title' | 'issues'>('score');
  const [filterScore, setFilterScore] = useState<'all' | 'poor' | 'good' | 'excellent'>('all');
  const { analyticsData } = useAnalyticsStore();

  const productSEOScorer = new ProductSEOScorer();

  useEffect(() => {
    if (analyticsData?.products) {
      analyzeProducts();
    }
  }, [analyticsData]);

  const analyzeProducts = async () => {
    if (!analyticsData?.products) return;

    setLoading(true);
    try {
      // Analyze ALL products - no arbitrary limits!
      const results = await productSEOScorer.bulkAnalyzeProducts(analyticsData.products);
      setAnalyses(results);
    } catch (error) {
      console.error('Product SEO analysis failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    if (score >= 50) return 'text-orange-600';
    return 'text-red-600';
  };

  const getScoreBadge = (score: number) => {
    if (score >= 85) return { label: 'Excellent', color: 'bg-green-100 text-green-800' };
    if (score >= 70) return { label: 'Good', color: 'bg-yellow-100 text-yellow-800' };
    if (score >= 50) return { label: 'Needs Work', color: 'bg-orange-100 text-orange-800' };
    return { label: 'Critical', color: 'bg-red-100 text-red-800' };
  };

  const filteredAnalyses = analyses.filter(analysis => {
    switch (filterScore) {
      case 'poor': return analysis.score < 50;
      case 'good': return analysis.score >= 50 && analysis.score < 85;
      case 'excellent': return analysis.score >= 85;
      default: return true;
    }
  });

  const sortedAnalyses = [...filteredAnalyses].sort((a, b) => {
    switch (sortBy) {
      case 'score': return a.score - b.score; // Worst first
      case 'title': return a.title.current.localeCompare(b.title.current);
      case 'issues': 
        const aIssues = a.title.issues.length + a.content.issues.length + a.images.issues.length;
        const bIssues = b.title.issues.length + b.content.issues.length + b.images.issues.length;
        return bIssues - aIssues; // Most issues first
      default: return 0;
    }
  });

  const avgScore = analyses.length > 0 ? Math.round(analyses.reduce((sum, a) => sum + a.score, 0) / analyses.length) : 0;
  const poorProducts = analyses.filter(a => a.score < 50).length;
  const excellentProducts = analyses.filter(a => a.score >= 85).length;

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-64 bg-gray-200 rounded-lg"></div>
            <div className="h-64 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (analyses.length === 0) {
    return (
      <Alert>
        <FileText className="h-4 w-4" />
        <AlertTitle>No Product Analysis Available</AlertTitle>
        <AlertDescription>
          Connect your Shopify store to analyze individual product pages.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <FileText className="h-6 w-6 text-purple-500" />
                Product Page SEO Scorer
              </CardTitle>
              <CardDescription>
                Individual product analysis with optimization templates
              </CardDescription>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-purple-700">{avgScore}%</p>
              <p className="text-sm text-gray-600">Average Score</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <FileText className="h-8 w-8 mx-auto mb-2 text-purple-500" />
            <p className="text-2xl font-bold">{analyses.length}</p>
            <p className="text-sm text-gray-600">Pages Analyzed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-red-500" />
            <p className="text-2xl font-bold">{poorProducts}</p>
            <p className="text-sm text-gray-600">Need Urgent Fix</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <p className="text-2xl font-bold">{excellentProducts}</p>
            <p className="text-sm text-gray-600">Excellent Pages</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Target className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <p className="text-2xl font-bold">{Math.round(avgScore)}%</p>
            <p className="text-sm text-gray-600">Avg SEO Score</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="products" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="products">
            📄 Product Analysis
          </TabsTrigger>
          <TabsTrigger value="templates">
            📝 Optimization Templates
          </TabsTrigger>
          <TabsTrigger value="bulk-tools">
            🛠️ Bulk Tools
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-4">
          {/* Filters and Sorting */}
          <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <select 
                value={filterScore} 
                onChange={(e) => setFilterScore(e.target.value as any)}
                className="px-3 py-1 border rounded"
              >
                <option value="all">All Products</option>
                <option value="poor">Critical (0-49)</option>
                <option value="good">Good (50-84)</option>
                <option value="excellent">Excellent (85+)</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <SortDesc className="h-4 w-4" />
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value as any)}
                className="px-3 py-1 border rounded"
              >
                <option value="score">Worst Score First</option>
                <option value="title">Alphabetical</option>
                <option value="issues">Most Issues First</option>
              </select>
            </div>
            <div className="ml-auto">
              <Badge variant="outline">
                {filteredAnalyses.length} of {analyses.length} products
              </Badge>
            </div>
          </div>

          {/* Products List */}
          <div className="space-y-3">
            {sortedAnalyses.map((analysis, idx) => (
              <Card 
                key={idx}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  selectedProduct?.url === analysis.url ? 'ring-2 ring-purple-400' : ''
                }`}
                onClick={() => setSelectedProduct(selectedProduct?.url === analysis.url ? null : analysis)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-lg truncate">{analysis.title.current}</h4>
                        <Badge className={getScoreBadge(analysis.score).color}>
                          {getScoreBadge(analysis.score).label}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600 flex items-center gap-4">
                        <span>Score: <strong className={getScoreColor(analysis.score)}>{analysis.score}%</strong></span>
                        <span>Images: {analysis.images.total}</span>
                        <span>Words: {analysis.content.wordCount}</span>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold mb-1">{analysis.score}</div>
                      <div className="w-16">
                        <Progress value={analysis.score} className="h-2" />
                      </div>
                    </div>
                  </div>

                  {/* Category Scores */}
                  <div className="grid grid-cols-6 gap-2 text-sm">
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Title</p>
                      <p className={`font-bold ${getScoreColor(analysis.title.score)}`}>{analysis.title.score}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Description</p>
                      <p className={`font-bold ${getScoreColor(analysis.metaDescription.score)}`}>{analysis.metaDescription.score}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Content</p>
                      <p className={`font-bold ${getScoreColor(analysis.content.score)}`}>{analysis.content.score}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Images</p>
                      <p className={`font-bold ${getScoreColor(analysis.images.score)}`}>{analysis.images.score}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Headings</p>
                      <p className={`font-bold ${getScoreColor(analysis.headings.score)}`}>{analysis.headings.score}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-xs text-gray-500">Performance</p>
                      <p className={`font-bold ${getScoreColor(analysis.performance.score)}`}>{analysis.performance.score}</p>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {selectedProduct?.url === analysis.url && (
                    <div className="mt-4 pt-4 border-t space-y-4">
                      {/* Title Optimization */}
                      <div className="bg-blue-50 rounded-lg p-3">
                        <h5 className="font-medium text-blue-900 mb-2">📝 Title Optimization</h5>
                        <div className="space-y-2 text-sm">
                          <div>
                            <p className="text-blue-700 font-medium">Current:</p>
                            <p className="text-gray-700">{analysis.title.current}</p>
                          </div>
                          <div>
                            <p className="text-green-700 font-medium">Optimized:</p>
                            <p className="text-green-800 bg-green-50 p-2 rounded">{analysis.title.optimal}</p>
                          </div>
                          {analysis.title.issues.length > 0 && (
                            <div>
                              <p className="text-red-700 font-medium">Issues:</p>
                              <ul className="text-red-600 space-y-1">
                                {analysis.title.issues.map((issue, idx) => (
                                  <li key={idx}>• {issue}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Meta Description */}
                      <div className="bg-green-50 rounded-lg p-3">
                        <h5 className="font-medium text-green-900 mb-2">📄 Meta Description</h5>
                        <div className="space-y-2 text-sm">
                          <div>
                            <p className="text-green-700 font-medium">Optimized Description:</p>
                            <p className="text-green-800 bg-green-100 p-2 rounded">{analysis.metaDescription.optimal}</p>
                          </div>
                        </div>
                      </div>

                      {/* Action Recommendations */}
                      <div className="bg-yellow-50 rounded-lg p-3">
                        <h5 className="font-medium text-yellow-900 mb-2 flex items-center gap-1">
                          <Lightbulb className="h-4 w-4" />
                          Recommended Actions
                        </h5>
                        <ul className="space-y-1 text-sm text-yellow-800">
                          {analysis.recommendations.map((rec, idx) => (
                            <li key={idx}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <div className="space-y-6">
            {productSEOScorer.getOptimizationTemplates().map((templateGroup, idx) => (
              <Card key={idx}>
                <CardHeader>
                  <CardTitle className="text-lg">{templateGroup.category}</CardTitle>
                  <CardDescription>Ready-to-use templates for optimization</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {templateGroup.templates.map((template, tIdx) => (
                      <div key={tIdx} className="border rounded-lg p-3">
                        <h4 className="font-medium mb-1">{template.title}</h4>
                        <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                        <div className="bg-gray-50 p-2 rounded text-sm font-mono">
                          {template.example}
                        </div>
                        <Button size="sm" variant="outline" className="mt-2">
                          <Copy className="h-3 w-3 mr-1" />
                          Copy Template
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="bulk-tools" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Export Analysis
                </CardTitle>
                <CardDescription>
                  Download detailed SEO analysis for all products
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  Download CSV Report
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Edit3 className="h-5 w-5" />
                  Bulk Editor
                </CardTitle>
                <CardDescription>
                  Edit multiple product titles and descriptions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" variant="outline">
                  <Edit3 className="h-4 w-4 mr-2" />
                  Open Bulk Editor
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Refresh Button */}
      <div className="flex justify-center">
        <Button onClick={analyzeProducts} disabled={loading} variant="outline">
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh Analysis
        </Button>
      </div>
    </div>
  );
}