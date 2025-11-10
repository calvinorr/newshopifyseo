'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Target,
  AlertCircle,
  CheckCircle,
  XCircle,
  ArrowUp,
  ArrowDown,
  Trophy,
  Zap
} from 'lucide-react';
import { 
  competitiveBenchmarking,
  type CompetitivePosition,
  type MarketOpportunity 
} from '@/lib/competitive-benchmarking';

interface BenchmarkDashboardProps {
  storeMetrics: Record<string, number>;
}

export function CompetitiveBenchmarkDashboard({ storeMetrics }: BenchmarkDashboardProps) {
  const [loading, setLoading] = useState(true);
  const [benchmarkData, setBenchmarkData] = useState<{
    overall: string;
    positions: CompetitivePosition[];
    opportunities: MarketOpportunity[];
    recommendations: string[];
  } | null>(null);

  useEffect(() => {
    loadBenchmarkData();
  }, [storeMetrics]);

  const loadBenchmarkData = async () => {
    setLoading(true);
    try {
      const data = await competitiveBenchmarking.generateBenchmarkDashboard(storeMetrics);
      setBenchmarkData(data);
    } catch (error) {
      console.error('Failed to load benchmark data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-32 bg-gray-200 rounded-lg"></div>
        <div className="h-64 bg-gray-200 rounded-lg"></div>
      </div>
    );
  }

  if (!benchmarkData) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>No benchmark data available</AlertTitle>
        <AlertDescription>
          Unable to load competitive benchmark data. Please try again later.
        </AlertDescription>
      </Alert>
    );
  }

  const getOverallIcon = (rating: string) => {
    if (rating.includes('Excellent')) return <Trophy className="h-5 w-5 text-yellow-500" />;
    if (rating.includes('Good')) return <CheckCircle className="h-5 w-5 text-green-500" />;
    if (rating.includes('Fair')) return <AlertCircle className="h-5 w-5 text-yellow-500" />;
    return <XCircle className="h-5 w-5 text-red-500" />;
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'improving') return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (trend === 'declining') return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-500" />;
  };

  const getPercentileColor = (percentile: number) => {
    if (percentile >= 75) return 'text-green-600 bg-green-50';
    if (percentile >= 50) return 'text-yellow-600 bg-yellow-50';
    if (percentile >= 25) return 'text-orange-600 bg-orange-50';
    return 'text-red-600 bg-red-50';
  };

  const getDifficultyBadge = (difficulty: string) => {
    const colors: Record<string, string> = {
      easy: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      hard: 'bg-red-100 text-red-800'
    };
    return colors[difficulty] || colors.medium;
  };

  return (
    <div className="space-y-6">
      {/* Overall Performance Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Competitive Position</CardTitle>
              <CardDescription>How you compare to industry standards</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {getOverallIcon(benchmarkData.overall)}
              <span className="font-semibold">{benchmarkData.overall}</span>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Metric Comparisons */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Benchmarks</CardTitle>
          <CardDescription>Your metrics vs. industry standards</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {benchmarkData.positions.map((position, index) => (
              <div key={index} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{position.metric}</span>
                    {getTrendIcon(position.trend)}
                  </div>
                  <Badge className={getPercentileColor(position.percentile)}>
                    {position.percentile}th percentile
                  </Badge>
                </div>
                
                <div className="grid grid-cols-3 gap-4 mb-3 text-sm">
                  <div>
                    <span className="text-gray-500">Your Value:</span>
                    <span className="ml-2 font-medium">{position.yourValue.toFixed(1)}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Industry Avg:</span>
                    <span className="ml-2 font-medium">{position.industryAverage.toFixed(1)}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Top Performer:</span>
                    <span className="ml-2 font-medium">{position.topPerformer.toFixed(1)}</span>
                  </div>
                </div>

                <Progress 
                  value={position.percentile} 
                  className="h-2 mb-2"
                />

                <p className="text-sm text-gray-600">{position.opportunity}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Market Opportunities */}
      <Card>
        <CardHeader>
          <CardTitle>Market Opportunities</CardTitle>
          <CardDescription>Identified growth opportunities based on competitive analysis</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {benchmarkData.opportunities.slice(0, 5).map((opportunity) => (
              <div key={opportunity.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-medium flex items-center gap-2">
                      <Target className="h-4 w-4" />
                      {opportunity.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">{opportunity.description}</p>
                  </div>
                  <Badge className={getDifficultyBadge(opportunity.difficulty)}>
                    {opportunity.difficulty}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-4 my-3 text-sm">
                  <div className="flex items-center gap-1">
                    <ArrowUp className="h-3 w-3 text-green-500" />
                    <span className="text-gray-600">
                      +{opportunity.potentialImpact.traffic.toLocaleString()} visitors
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <ArrowUp className="h-3 w-3 text-green-500" />
                    <span className="text-gray-600">
                      +${opportunity.potentialImpact.revenue.toLocaleString()} revenue
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Zap className="h-3 w-3 text-yellow-500" />
                    <span className="text-gray-600">
                      {opportunity.potentialImpact.timeToImpact}
                    </span>
                  </div>
                </div>

                <div className="mt-3">
                  <p className="text-sm font-medium mb-1">Action Steps:</p>
                  <ul className="text-sm text-gray-600 list-disc list-inside">
                    {opportunity.actionSteps.slice(0, 3).map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                </div>

                {opportunity.competitors.length > 0 && (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-sm text-gray-500">Competitors:</span>
                    {opportunity.competitors.map((comp, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {comp}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      {benchmarkData.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Strategic Recommendations</CardTitle>
            <CardDescription>Priority actions based on competitive analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {benchmarkData.recommendations.map((rec, index) => (
                <Alert key={index}>
                  <Target className="h-4 w-4" />
                  <AlertDescription>{rec}</AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}