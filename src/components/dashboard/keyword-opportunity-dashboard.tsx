'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Search,
  TrendingUp,
  Target,
  DollarSign,
  Users,
  BarChart3,
  Lightbulb,
  Star,
  Trophy,
  Eye,
  ArrowUp,
  ArrowDown,
  Minus,
  RefreshCw
} from 'lucide-react';
import { KeywordResearcher, type KeywordCategory, type KeywordOpportunity } from '@/lib/keyword-research';
import { useAnalyticsStore } from '@/lib/store';

export function KeywordOpportunityDashboard() {
  const [keywordData, setKeywordData] = useState<KeywordCategory[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedKeyword, setSelectedKeyword] = useState<KeywordOpportunity | null>(null);
  const { analyticsData } = useAnalyticsStore();

  const keywordResearcher = new KeywordResearcher();

  useEffect(() => {
    if (analyticsData?.products) {
      analyzeKeywords();
    }
  }, [analyticsData]);

  const analyzeKeywords = async () => {
    if (!analyticsData?.products) return;
    
    setLoading(true);
    try {
      const categories = await keywordResearcher.analyzeKeywordOpportunities(analyticsData.products);
      setKeywordData(categories);
    } catch (error) {
      console.error('Keyword analysis failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankingIcon = (rank?: number) => {
    if (!rank) return <Minus className="h-4 w-4 text-gray-400" />;
    if (rank <= 3) return <Trophy className="h-4 w-4 text-yellow-500" />;
    if (rank <= 10) return <ArrowUp className="h-4 w-4 text-green-500" />;
    if (rank <= 30) return <ArrowDown className="h-4 w-4 text-orange-500" />;
    return <ArrowDown className="h-4 w-4 text-red-500" />;
  };

  const getIntentColor = (intent: string) => {
    switch (intent) {
      case 'transactional': return 'bg-green-100 text-green-800';
      case 'informational': return 'bg-blue-100 text-blue-800';
      case 'navigational': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="h-48 bg-gray-200 rounded-lg"></div>
            <div className="h-48 bg-gray-200 rounded-lg"></div>
            <div className="h-48 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!keywordData) {
    return (
      <Alert>
        <Search className="h-4 w-4" />
        <AlertTitle>No Keyword Data Available</AlertTitle>
        <AlertDescription>
          Connect your Shopify store to analyze keyword opportunities.
        </AlertDescription>
      </Alert>
    );
  }

  const totalKeywords = keywordData.reduce((sum, cat) => sum + cat.keywords.length, 0);
  const totalSearchVolume = keywordData.reduce((sum, cat) => sum + cat.totalSearchVolume, 0);
  const moneyKeywords = keywordData.reduce((sum, cat) => sum + cat.keywords.filter(kw => kw.isMoneyKeyword).length, 0);
  const easyKeywords = keywordData.reduce((sum, cat) => sum + cat.keywords.filter(kw => kw.difficulty < 40).length, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <Search className="h-6 w-6 text-green-500" />
                Keyword Opportunities
              </CardTitle>
              <CardDescription>
                What people search for to find products like yours
              </CardDescription>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-green-700">{totalKeywords}</p>
              <p className="text-sm text-gray-600">Keywords Analyzed</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <p className="text-2xl font-bold">{formatNumber(totalSearchVolume)}</p>
            <p className="text-sm text-gray-600">Monthly Searches</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <DollarSign className="h-8 w-8 mx-auto mb-2 text-yellow-500" />
            <p className="text-2xl font-bold">{moneyKeywords}</p>
            <p className="text-sm text-gray-600">Money Keywords</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Target className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <p className="text-2xl font-bold">{easyKeywords}</p>
            <p className="text-sm text-gray-600">Easy Opportunities</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <BarChart3 className="h-8 w-8 mx-auto mb-2 text-purple-500" />
            <p className="text-2xl font-bold">{Math.round(keywordData.reduce((sum, cat) => sum + cat.avgDifficulty, 0) / keywordData.length)}</p>
            <p className="text-sm text-gray-600">Avg Difficulty</p>
          </CardContent>
        </Card>
      </div>

      {/* Category Tabs */}
      <Tabs defaultValue={keywordData[0]?.name || 'primary'} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          {keywordData.map((category) => (
            <TabsTrigger key={category.name} value={category.name} className="text-xs">
              {category.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {keywordData.map((category) => (
          <TabsContent key={category.name} value={category.name} className="space-y-4">
            {/* Category Overview */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5" />
                      {category.name} Keywords
                    </CardTitle>
                    <CardDescription>
                      {category.keywords.length} keywords • {formatNumber(category.totalSearchVolume)} monthly searches
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-blue-600">{Math.round(category.opportunityScore)}</p>
                    <p className="text-sm text-gray-600">Opportunity Score</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Total Search Volume</p>
                    <p className="font-bold text-lg">{formatNumber(category.totalSearchVolume)}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Average Difficulty</p>
                    <p className="font-bold text-lg">{Math.round(category.avgDifficulty)}%</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Money Keywords</p>
                    <p className="font-bold text-lg">{category.keywords.filter(kw => kw.isMoneyKeyword).length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Keywords List */}
            <div className="space-y-3">
              {category.keywords
                .sort((a, b) => (b.isMoneyKeyword ? 1 : 0) - (a.isMoneyKeyword ? 1 : 0) || b.searchVolume - a.searchVolume)
                .map((keyword, idx) => (
                  <Card 
                    key={idx}
                    className={`cursor-pointer transition-all hover:shadow-md ${
                      selectedKeyword?.keyword === keyword.keyword ? 'ring-2 ring-blue-400' : ''
                    }`}
                    onClick={() => setSelectedKeyword(selectedKeyword?.keyword === keyword.keyword ? null : keyword)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium text-lg">{keyword.keyword}</h4>
                            {keyword.isMoneyKeyword && (
                              <Badge className="bg-yellow-100 text-yellow-800">
                                <DollarSign className="h-3 w-3 mr-1" />
                                Money Keyword
                              </Badge>
                            )}
                            <Badge className={getIntentColor(keyword.intent)}>
                              {keyword.intent}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <TrendingUp className="h-4 w-4" />
                              <span>{formatNumber(keyword.searchVolume)}/month</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Target className="h-4 w-4" />
                              <span className={keywordResearcher.getDifficultyLabel(keyword.difficulty).color}>
                                {keywordResearcher.getDifficultyLabel(keyword.difficulty).label} ({keyword.difficulty}%)
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              {getRankingIcon(keyword.currentRank)}
                              <span>
                                {keyword.currentRank ? `Rank #${keyword.currentRank}` : 'Not Ranking'}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-green-600">
                            {keyword.estimatedTraffic > 0 ? formatNumber(keyword.estimatedTraffic) : '0'}
                          </div>
                          <p className="text-xs text-gray-500">Est. Traffic/Month</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-xs text-gray-500">Relevance Score</p>
                          <Progress value={keyword.relevanceScore} className="h-2 mt-1" />
                          <p className="text-xs mt-1">{Math.round(keyword.relevanceScore)}%</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Traffic Potential</p>
                          <p className="text-sm font-medium mt-1">
                            {keywordResearcher.getTrafficPotential(keyword.searchVolume, keyword.difficulty)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Competition</p>
                          <p className="text-sm mt-1">
                            {keyword.competitorRanking.length} competitors in top 10
                          </p>
                        </div>
                      </div>

                      {/* Expanded Details */}
                      {selectedKeyword?.keyword === keyword.keyword && (
                        <div className="mt-4 pt-4 border-t space-y-3">
                          {/* Competitors */}
                          {keyword.competitorRanking.length > 0 && (
                            <div>
                              <p className="font-medium text-sm mb-2">Top Competitors:</p>
                              <div className="grid grid-cols-3 gap-2">
                                {keyword.competitorRanking.map((comp, idx) => (
                                  <div key={idx} className="bg-red-50 rounded p-2">
                                    <p className="text-xs font-medium">{comp.competitor}</p>
                                    <p className="text-xs text-red-600">#{comp.position}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Recommendations */}
                          <div>
                            <p className="font-medium text-sm mb-2 flex items-center gap-1">
                              <Lightbulb className="h-4 w-4" />
                              Action Plan:
                            </p>
                            <ul className="space-y-1">
                              {keyword.recommendations.map((rec, idx) => (
                                <li key={idx} className="text-sm text-green-700 flex items-start gap-1">
                                  <span className="text-green-500 mt-1">•</span>
                                  <span>{rec}</span>
                                </li>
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
        ))}
      </Tabs>

      {/* Quick Actions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-blue-900 mb-1">Next Steps</h4>
              <p className="text-sm text-blue-700">
                Focus on {easyKeywords} easy opportunities with combined {formatNumber(
                  keywordData.reduce((sum, cat) => 
                    sum + cat.keywords
                      .filter(kw => kw.difficulty < 40)
                      .reduce((kwSum, kw) => kwSum + kw.searchVolume, 0), 0
                  )
                )} monthly searches
              </p>
            </div>
            <Button onClick={analyzeKeywords} disabled={loading} className="bg-blue-600 hover:bg-blue-700">
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh Analysis
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}