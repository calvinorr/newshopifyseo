'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  TrendingUp, 
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Target,
  AlertCircle,
  CheckCircle,
  ArrowUp,
  ArrowDown,
  Download,
  Mail,
  Calendar,
  Zap,
  Award,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';
import { ceoReportService, type CEOReport } from '@/lib/ceo-report';
import { useAnalyticsStore } from '@/lib/store';

export function CEOReportDashboard() {
  const [report, setReport] = useState<CEOReport | null>(null);
  const [loading, setLoading] = useState(true);
  const { analyticsData } = useAnalyticsStore();

  useEffect(() => {
    if (analyticsData) {
      generateReport();
    }
  }, [analyticsData]);

  const generateReport = async () => {
    if (!analyticsData) return;
    
    setLoading(true);
    try {
      const newReport = await ceoReportService.generateReport(analyticsData);
      setReport(newReport);
    } catch (error) {
      console.error('Failed to generate CEO report:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!report) return;
    
    const content = ceoReportService.formatForEmail(report);
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CEO-Report-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg mb-4"></div>
          <div className="h-64 bg-gray-200 rounded-lg mb-4"></div>
          <div className="h-48 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>No report available</AlertTitle>
        <AlertDescription>
          Unable to generate CEO report. Please ensure you have analytics data available.
        </AlertDescription>
      </Alert>
    );
  }

  const getPerformanceColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    if (score >= 40) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getPerformanceLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Attention';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'excellent':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'good':
        return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'critical':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getTrendIcon = (trend: string, changePercent: number) => {
    if (trend === 'up') {
      return <ArrowUp className={`h-4 w-4 ${changePercent > 10 ? 'text-green-500' : 'text-green-400'}`} />;
    }
    if (trend === 'down') {
      return <ArrowDown className={`h-4 w-4 ${changePercent < -10 ? 'text-red-500' : 'text-orange-400'}`} />;
    }
    return <span className="text-gray-400">→</span>;
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Header with Performance Score */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold">Weekly CEO Report</CardTitle>
              <CardDescription>
                {formatDate(report.period.start)} - {formatDate(report.period.end)}
              </CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className={`h-20 w-20 rounded-full ${getPerformanceColor(report.performanceScore)} flex items-center justify-center`}>
                  <span className="text-2xl font-bold text-white">{report.performanceScore}</span>
                </div>
                <p className="text-sm font-medium mt-1">{getPerformanceLabel(report.performanceScore)}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={downloadReport}>
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button variant="outline" size="sm">
                  <Mail className="h-4 w-4 mr-2" />
                  Email
                </Button>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Executive Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-blue-500" />
            Executive Summary
          </CardTitle>
          <div className="mt-2">
            <h3 className="text-lg font-semibold">{report.executiveSummary.headline}</h3>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Key Wins */}
            <div>
              <h4 className="font-medium text-green-700 mb-2 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Key Wins
              </h4>
              <ul className="space-y-1">
                {report.executiveSummary.keyWins.map((win, idx) => (
                  <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-green-500 mt-0.5">•</span>
                    {win}
                  </li>
                ))}
              </ul>
            </div>

            {/* Challenges */}
            <div>
              <h4 className="font-medium text-orange-700 mb-2 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Challenges
              </h4>
              <ul className="space-y-1">
                {report.executiveSummary.challenges.map((challenge, idx) => (
                  <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-orange-500 mt-0.5">•</span>
                    {challenge}
                  </li>
                ))}
              </ul>
            </div>

            {/* Priorities */}
            <div>
              <h4 className="font-medium text-blue-700 mb-2 flex items-center gap-2">
                <Target className="h-4 w-4" />
                This Week's Priorities
              </h4>
              <ul className="space-y-1">
                {report.executiveSummary.priorities.map((priority, idx) => (
                  <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-blue-500 mt-0.5">{idx + 1}.</span>
                    {priority}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Key Performance Metrics</CardTitle>
          <CardDescription>Week-over-week comparison</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Revenue */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">Revenue</span>
                </div>
                {getStatusIcon(report.metrics.revenue.status)}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold">
                  ${report.metrics.revenue.current.toLocaleString()}
                </span>
                <div className="flex items-center gap-1">
                  {getTrendIcon(report.metrics.revenue.trend, report.metrics.revenue.changePercent)}
                  <span className={`text-sm ${
                    report.metrics.revenue.change > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {report.metrics.revenue.changePercent > 0 ? '+' : ''}
                    {report.metrics.revenue.changePercent.toFixed(1)}%
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Previous: ${report.metrics.revenue.previous.toLocaleString()}
              </p>
            </div>

            {/* Orders */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">Orders</span>
                </div>
                {getStatusIcon(report.metrics.orders.status)}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold">
                  {report.metrics.orders.current}
                </span>
                <div className="flex items-center gap-1">
                  {getTrendIcon(report.metrics.orders.trend, report.metrics.orders.changePercent)}
                  <span className={`text-sm ${
                    report.metrics.orders.change > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {report.metrics.orders.changePercent > 0 ? '+' : ''}
                    {report.metrics.orders.changePercent.toFixed(1)}%
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Previous: {report.metrics.orders.previous}
              </p>
            </div>

            {/* Average Order Value */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">Avg Order Value</span>
                </div>
                {getStatusIcon(report.metrics.averageOrderValue.status)}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold">
                  ${report.metrics.averageOrderValue.current.toFixed(0)}
                </span>
                <div className="flex items-center gap-1">
                  {getTrendIcon(report.metrics.averageOrderValue.trend, report.metrics.averageOrderValue.changePercent)}
                  <span className={`text-sm ${
                    report.metrics.averageOrderValue.change > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {report.metrics.averageOrderValue.changePercent > 0 ? '+' : ''}
                    {report.metrics.averageOrderValue.changePercent.toFixed(1)}%
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Previous: ${report.metrics.averageOrderValue.previous.toFixed(0)}
              </p>
            </div>

            {/* Customers */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">Customers</span>
                </div>
                {getStatusIcon(report.metrics.customers.status)}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold">
                  {report.metrics.customers.current}
                </span>
                <div className="flex items-center gap-1">
                  {getTrendIcon(report.metrics.customers.trend, report.metrics.customers.changePercent)}
                  <span className={`text-sm ${
                    report.metrics.customers.change > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {report.metrics.customers.changePercent > 0 ? '+' : ''}
                    {report.metrics.customers.changePercent.toFixed(1)}%
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Previous: {report.metrics.customers.previous}
              </p>
            </div>

            {/* Conversion Rate */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">Conversion Rate</span>
                </div>
                {getStatusIcon(report.metrics.conversionRate.status)}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold">
                  {report.metrics.conversionRate.current.toFixed(2)}%
                </span>
                <div className="flex items-center gap-1">
                  {getTrendIcon(report.metrics.conversionRate.trend, report.metrics.conversionRate.changePercent)}
                  <span className={`text-sm ${
                    report.metrics.conversionRate.change > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {report.metrics.conversionRate.changePercent > 0 ? '+' : ''}
                    {report.metrics.conversionRate.changePercent.toFixed(1)}%
                  </span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Previous: {report.metrics.conversionRate.previous.toFixed(2)}%
              </p>
            </div>

            {/* Top Channel */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Zap className="h-4 w-4 text-gray-500" />
                  <span className="font-medium">Top Channel</span>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold">
                  {report.metrics.topChannel.name}
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-1">
                ${report.metrics.topChannel.revenue.toLocaleString()} revenue
                {report.metrics.topChannel.change !== 0 && (
                  <span className={`ml-2 ${
                    report.metrics.topChannel.change > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    ({report.metrics.topChannel.change > 0 ? '+' : ''}
                    {report.metrics.topChannel.change.toFixed(1)}%)
                  </span>
                )}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Business Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            Business Insights
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {report.insights.map((insight, idx) => (
              <Alert key={idx} className={
                insight.type === 'success' ? 'border-green-200 bg-green-50' :
                insight.type === 'warning' ? 'border-orange-200 bg-orange-50' :
                'border-blue-200 bg-blue-50'
              }>
                <div className="flex items-start gap-3">
                  {insight.type === 'success' && <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />}
                  {insight.type === 'warning' && <AlertTriangle className="h-5 w-5 text-orange-500 mt-0.5" />}
                  {insight.type === 'opportunity' && <Lightbulb className="h-5 w-5 text-blue-500 mt-0.5" />}
                  <div className="flex-1">
                    <AlertTitle className="text-sm font-semibold">{insight.title}</AlertTitle>
                    <AlertDescription className="mt-1 text-sm">{insight.description}</AlertDescription>
                    {insight.metric && (
                      <Badge variant="outline" className="mt-2 text-xs">
                        Related to: {insight.metric}
                      </Badge>
                    )}
                  </div>
                  <Badge className={
                    insight.impact === 'high' ? 'bg-red-100 text-red-800' :
                    insight.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }>
                    {insight.impact} impact
                  </Badge>
                </div>
              </Alert>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5 text-purple-500" />
            Actionable Recommendations
          </CardTitle>
          <CardDescription>Prioritized actions to improve performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {report.recommendations.map((rec, idx) => (
              <div key={idx} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-semibold flex items-center gap-2">
                      <span className="flex items-center justify-center h-6 w-6 rounded-full bg-purple-100 text-purple-700 text-sm font-bold">
                        {rec.priority}
                      </span>
                      {rec.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">{rec.reason}</p>
                  </div>
                  <Badge className={
                    rec.effort === 'quick-win' ? 'bg-green-100 text-green-800' :
                    rec.effort === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {rec.effort}
                  </Badge>
                </div>
                
                <div className="bg-blue-50 rounded p-2 mt-3 mb-3">
                  <p className="text-sm font-medium text-blue-700">Expected Impact:</p>
                  <p className="text-sm text-blue-600">{rec.expectedImpact}</p>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Action Steps:</p>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {rec.actionSteps.map((step, stepIdx) => (
                      <li key={stepIdx} className="flex items-start gap-2">
                        <span className="text-purple-500 mt-0.5">→</span>
                        {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}