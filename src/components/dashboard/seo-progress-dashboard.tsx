'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp,
  TrendingDown,
  Minus,
  Calendar,
  Target,
  Zap,
  Award,
  BarChart3,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  Clock,
  Star
} from 'lucide-react';
import { SEOProgressTracker, type ProgressSummary } from '@/lib/seo-progress-tracker';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart } from 'recharts';

interface SEOProgressDashboardProps {
  currentSEOScore?: any;
}

export function SEOProgressDashboard({ currentSEOScore }: SEOProgressDashboardProps) {
  const [progressSummary30d, setProgressSummary30d] = useState<ProgressSummary | null>(null);
  const [progressSummary7d, setProgressSummary7d] = useState<ProgressSummary | null>(null);
  const [detailedProgress, setDetailedProgress] = useState<any>(null);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'7d' | '30d' | '90d'>('30d');

  const progressTracker = new SEOProgressTracker();

  useEffect(() => {
    loadProgressData();
    
    // Save current snapshot if we have SEO score data
    if (currentSEOScore) {
      const snapshot = progressTracker.getCurrentSnapshot(currentSEOScore);
      progressTracker.saveProgressSnapshot(snapshot);
      
      // Reload data after saving
      setTimeout(() => loadProgressData(), 100);
    }
  }, [currentSEOScore]);

  const loadProgressData = () => {
    const summary30d = progressTracker.getProgressSummary('30d');
    const summary7d = progressTracker.getProgressSummary('7d');
    const detailed = progressTracker.getDetailedProgress();
    
    setProgressSummary30d(summary30d);
    setProgressSummary7d(summary7d);
    setDetailedProgress(detailed);
  };

  const getTrendIcon = (trend: string, change: number) => {
    if (trend === 'improving') return <TrendingUp className="h-5 w-5 text-green-500" />;
    if (trend === 'declining') return <TrendingDown className="h-5 w-5 text-red-500" />;
    return <Minus className="h-5 w-5 text-gray-400" />;
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'improving': return 'text-green-600 bg-green-50';
      case 'declining': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatScoreChange = (change: number) => {
    const sign = change > 0 ? '+' : '';
    return `${sign}${change.toFixed(1)}`;
  };

  if (!progressSummary30d || !progressSummary7d || !detailedProgress) {
    return (
      <Alert>
        <Clock className="h-4 w-4" />
        <AlertTitle>Building Progress History</AlertTitle>
        <AlertDescription>
          SEO progress tracking will show trends after a few days of data collection.
        </AlertDescription>
      </Alert>
    );
  }

  const hasProgressData = detailedProgress.chartData.length > 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-green-500" />
                SEO Progress Tracker
              </CardTitle>
              <CardDescription>
                Track your SEO improvements over time
              </CardDescription>
            </div>
            <div className="text-center">
              <div className="flex items-center gap-1 justify-center mb-1">
                {getTrendIcon(progressSummary30d.trend, progressSummary30d.scoreChange)}
                <span className={`text-2xl font-bold ${getTrendColor(progressSummary30d.trend).split(' ')[0]}`}>
                  {formatScoreChange(progressSummary30d.scoreChange)}
                </span>
              </div>
              <p className="text-sm text-gray-600">30-day change</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-1 mb-2">
              {getTrendIcon(progressSummary7d.trend, progressSummary7d.scoreChange)}
              <span className="text-lg font-bold">{formatScoreChange(progressSummary7d.scoreChange)}</span>
            </div>
            <p className="text-sm text-gray-600">7-Day Trend</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <p className="text-2xl font-bold">{progressSummary30d.improvementsCompleted}</p>
            <p className="text-sm text-gray-600">Products Improved</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <p className="text-2xl font-bold">{progressSummary30d.estimatedTrafficIncrease}%</p>
            <p className="text-sm text-gray-600">Est. Traffic Increase</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Calendar className="h-8 w-8 mx-auto mb-2 text-purple-500" />
            <p className="text-2xl font-bold">{detailedProgress.chartData.length}</p>
            <p className="text-sm text-gray-600">Days Tracked</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">
            📊 Overview
          </TabsTrigger>
          <TabsTrigger value="detailed">
            📈 Detailed Charts
          </TabsTrigger>
          <TabsTrigger value="improvements">
            🏆 Achievements
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Trend Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Progress Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* 7-day trend */}
                <div className={`rounded-lg p-4 ${getTrendColor(progressSummary7d.trend)}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {getTrendIcon(progressSummary7d.trend, progressSummary7d.scoreChange)}
                    <h4 className="font-medium">Past 7 Days</h4>
                  </div>
                  <p className="text-2xl font-bold mb-1">{formatScoreChange(progressSummary7d.scoreChange)} points</p>
                  <p className="text-sm opacity-80">{progressSummary7d.improvementsCompleted} products improved</p>
                </div>

                {/* 30-day trend */}
                <div className={`rounded-lg p-4 ${getTrendColor(progressSummary30d.trend)}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {getTrendIcon(progressSummary30d.trend, progressSummary30d.scoreChange)}
                    <h4 className="font-medium">Past 30 Days</h4>
                  </div>
                  <p className="text-2xl font-bold mb-1">{formatScoreChange(progressSummary30d.scoreChange)} points</p>
                  <p className="text-sm opacity-80">{progressSummary30d.improvementsCompleted} products improved</p>
                </div>

                {/* Traffic estimate */}
                <div className="rounded-lg p-4 bg-blue-50 text-blue-900">
                  <div className="flex items-center gap-2 mb-2">
                    <ArrowUp className="h-5 w-5 text-blue-500" />
                    <h4 className="font-medium">Traffic Impact</h4>
                  </div>
                  <p className="text-2xl font-bold mb-1">+{progressSummary30d.estimatedTrafficIncrease}%</p>
                  <p className="text-sm opacity-80">Estimated traffic increase</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-yellow-500" />
                Next Recommended Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {progressSummary30d.nextRecommendations.map((recommendation, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                    <Star className="h-5 w-5 text-yellow-500 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-yellow-800">{recommendation}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="detailed" className="space-y-4">
          {hasProgressData ? (
            <>
              {/* Score Trend Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>SEO Score Trend</CardTitle>
                  <CardDescription>Overall SEO score over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={detailedProgress.chartData}>
                        <defs>
                          <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          tick={{ fontSize: 12 }}
                          tickFormatter={(value) => new Date(value).toLocaleDateString()}
                        />
                        <YAxis domain={[0, 100]} />
                        <Tooltip 
                          labelFormatter={(value) => new Date(value).toLocaleDateString()}
                          formatter={(value: any) => [`${value.toFixed(1)}%`, 'SEO Score']}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="score" 
                          stroke="#3B82F6" 
                          fillOpacity={1} 
                          fill="url(#colorScore)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Category Breakdown Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Category Progress</CardTitle>
                  <CardDescription>SEO score breakdown by category</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={detailedProgress.chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="date" 
                          tick={{ fontSize: 12 }}
                          tickFormatter={(value) => new Date(value).toLocaleDateString()}
                        />
                        <YAxis domain={[0, 100]} />
                        <Tooltip 
                          labelFormatter={(value) => new Date(value).toLocaleDateString()}
                        />
                        <Legend />
                        <Line type="monotone" dataKey="titles" stroke="#EF4444" name="Titles" strokeWidth={2} />
                        <Line type="monotone" dataKey="descriptions" stroke="#F59E0B" name="Descriptions" strokeWidth={2} />
                        <Line type="monotone" dataKey="images" stroke="#10B981" name="Images" strokeWidth={2} />
                        <Line type="monotone" dataKey="structure" stroke="#3B82F6" name="Structure" strokeWidth={2} />
                        <Line type="monotone" dataKey="keywords" stroke="#8B5CF6" name="Keywords" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium text-gray-600 mb-2">Not Enough Data Yet</h3>
                <p className="text-gray-500">Charts will appear after collecting a few days of SEO data.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="improvements" className="space-y-4">
          {/* Recent Improvements */}
          {detailedProgress.improvements.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  Recent Improvements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {detailedProgress.improvements.map((improvement: any, idx: number) => (
                    <div key={improvement.id} className="flex items-center gap-4 p-3 border rounded-lg">
                      <div className="flex-shrink-0">
                        <Badge className={
                          improvement.impact === 'high' ? 'bg-green-100 text-green-800' :
                          improvement.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-blue-100 text-blue-800'
                        }>
                          {improvement.impact} impact
                        </Badge>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{improvement.category}</p>
                        <p className="text-sm text-gray-600">{improvement.description}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-green-600">
                          +{improvement.scoreImprovement} points
                        </p>
                        <p className="text-xs text-gray-500">{improvement.date}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Milestones */}
          {detailedProgress.milestones.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-yellow-500" />
                  Milestones Achieved
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {detailedProgress.milestones.map((milestone: any, idx: number) => (
                    <div key={idx} className="flex items-center gap-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <Award className="h-6 w-6 text-yellow-500 flex-shrink-0" />
                      <div className="flex-1">
                        <p className="font-medium text-yellow-900">{milestone.description}</p>
                        <p className="text-sm text-yellow-700">{new Date(milestone.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {detailedProgress.improvements.length === 0 && detailedProgress.milestones.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <Star className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium text-gray-600 mb-2">No Achievements Yet</h3>
                <p className="text-gray-500">Start making SEO improvements to see your achievements here!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}