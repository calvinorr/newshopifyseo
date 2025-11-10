'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FlaskConical,
  TrendingUp,
  Users,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  Pause,
  Play,
  StopCircle,
  Lightbulb,
  BarChart,
  Target,
  Zap,
  Info,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { 
  abTesting,
  type ABTest,
  type TestIdea,
  type TestResults
} from '@/lib/ab-testing';
import { useAnalyticsStore } from '@/lib/store';

export function ABTestingDashboard() {
  const [activeTests, setActiveTests] = useState<ABTest[]>([]);
  const [completedTests, setCompletedTests] = useState<ABTest[]>([]);
  const [testIdeas, setTestIdeas] = useState<TestIdea[]>([]);
  const [selectedTest, setSelectedTest] = useState<ABTest | null>(null);
  const [loading, setLoading] = useState(true);
  const { analyticsData } = useAnalyticsStore();

  useEffect(() => {
    if (analyticsData) {
      initializeTests();
    }
  }, [analyticsData]);

  const initializeTests = async () => {
    if (!analyticsData) return;
    
    setLoading(true);
    try {
      // Generate test ideas based on store data
      const ideas = await abTesting.generateTestIdeas(analyticsData);
      setTestIdeas(ideas);
      
      // Create mock active tests for demonstration
      const mockTests = createMockTests();
      setActiveTests(mockTests.filter(t => t.status === 'running'));
      setCompletedTests(mockTests.filter(t => t.status === 'completed'));
      
      // Select first active test by default
      if (mockTests.length > 0) {
        setSelectedTest(mockTests[0]);
      }
    } catch (error) {
      console.error('Failed to initialize A/B tests:', error);
    } finally {
      setLoading(false);
    }
  };

  const createMockTests = (): ABTest[] => {
    const baselineRate = 0.025; // 2.5% conversion rate
    
    // Create a running test
    const runningTest = abTesting.createTest(
      'Free Shipping Threshold Test',
      'Lowering free shipping threshold from $100 to $75 will increase conversion rate',
      'pricing',
      'conversion',
      baselineRate,
      0.15
    );
    
    // Simulate some data
    runningTest.status = 'running';
    runningTest.variants.control.metrics = {
      visitors: 2450,
      conversions: 61,
      revenue: 6100,
      conversionRate: 0.0249,
      averageOrderValue: 100
    };
    runningTest.variants.treatment.metrics = {
      visitors: 2480,
      conversions: 72,
      revenue: 6840,
      conversionRate: 0.029,
      averageOrderValue: 95
    };
    runningTest.sampleSize.current = 4930;
    runningTest.sampleSize.percentage = 65;
    
    // Create a completed test
    const completedTest = abTesting.createTest(
      'Product Image Style Test',
      'Lifestyle images will outperform plain product shots',
      'product',
      'conversion',
      baselineRate,
      0.1
    );
    
    completedTest.status = 'completed';
    completedTest.variants.control.metrics = {
      visitors: 5000,
      conversions: 125,
      revenue: 12500,
      conversionRate: 0.025,
      averageOrderValue: 100
    };
    completedTest.variants.treatment.metrics = {
      visitors: 5000,
      conversions: 145,
      revenue: 14500,
      conversionRate: 0.029,
      averageOrderValue: 100
    };
    completedTest.sampleSize.current = 10000;
    completedTest.sampleSize.percentage = 100;
    completedTest.winner = 'treatment';
    completedTest.results = abTesting.checkStatisticalSignificance(completedTest);
    
    return [runningTest, completedTest];
  };

  const handleTestAction = (test: ABTest, action: 'start' | 'pause' | 'stop') => {
    const updatedTests = activeTests.map(t => {
      if (t.id === test.id) {
        switch (action) {
          case 'start':
            return { ...t, status: 'running' as const };
          case 'pause':
            return { ...t, status: 'paused' as const };
          case 'stop':
            return { ...t, status: 'stopped' as const };
        }
      }
      return t;
    });
    setActiveTests(updatedTests);
  };

  const getStatusColor = (status: ABTest['status']) => {
    switch (status) {
      case 'running': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'stopped': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: TestIdea['priority']) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const renderTestResults = (test: ABTest) => {
    const results = abTesting.checkStatisticalSignificance(test);
    const control = test.variants.control.metrics;
    const treatment = test.variants.treatment.metrics;
    
    return (
      <div className="space-y-4">
        {/* Significance Alert */}
        {results.isSignificant ? (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4" />
            <AlertTitle>Statistically Significant Result!</AlertTitle>
            <AlertDescription>
              {results.lift.relative > 0 
                ? `Treatment is winning with ${results.lift.relative.toFixed(1)}% improvement`
                : `Control is winning with ${Math.abs(results.lift.relative).toFixed(1)}% better performance`
              }
            </AlertDescription>
          </Alert>
        ) : (
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Test In Progress</AlertTitle>
            <AlertDescription>
              {test.sampleSize.percentage < 100 
                ? `Need ${(100 - test.sampleSize.percentage).toFixed(0)}% more data for conclusive results`
                : 'No significant difference detected between variants'
              }
            </AlertDescription>
          </Alert>
        )}

        {/* Variant Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Control Variant */}
          <Card className="border-2 border-gray-200">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Control (Original)</CardTitle>
                {test.winner === 'control' && (
                  <Badge className="bg-green-100 text-green-800">Winner</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Visitors</span>
                  <span className="font-medium">{control.visitors.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Conversions</span>
                  <span className="font-medium">{control.conversions}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Conversion Rate</span>
                  <span className="font-bold text-lg">
                    {(control.conversionRate * 100).toFixed(2)}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Revenue</span>
                  <span className="font-medium">${control.revenue.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Treatment Variant */}
          <Card className={`border-2 ${results.isSignificant && results.lift.relative > 0 ? 'border-green-400' : 'border-gray-200'}`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Treatment (New)</CardTitle>
                {test.winner === 'treatment' && (
                  <Badge className="bg-green-100 text-green-800">Winner</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Visitors</span>
                  <span className="font-medium">{treatment.visitors.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Conversions</span>
                  <span className="font-medium">{treatment.conversions}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Conversion Rate</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg">
                      {(treatment.conversionRate * 100).toFixed(2)}%
                    </span>
                    {results.lift.relative !== 0 && (
                      <Badge variant={results.lift.relative > 0 ? 'default' : 'destructive'}>
                        {results.lift.relative > 0 ? <ArrowUp className="h-3 w-3 mr-1" /> : <ArrowDown className="h-3 w-3 mr-1" />}
                        {Math.abs(results.lift.relative).toFixed(1)}%
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Revenue</span>
                  <span className="font-medium">${treatment.revenue.toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Statistical Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Statistical Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-600">P-Value</p>
                <p className="font-medium">{results.pValue.toFixed(4)}</p>
              </div>
              <div>
                <p className="text-gray-600">Confidence</p>
                <p className="font-medium">{test.settings.confidence}%</p>
              </div>
              <div>
                <p className="text-gray-600">Sample Progress</p>
                <p className="font-medium">{test.sampleSize.percentage}%</p>
              </div>
              <div>
                <p className="text-gray-600">Z-Score</p>
                <p className="font-medium">{results.details.zScore.toFixed(2)}</p>
              </div>
            </div>
            
            {/* Recommendation */}
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium text-blue-900">Recommendation</p>
              <p className="text-sm text-blue-700">{results.recommendation}</p>
            </div>

            {/* Projected Impact */}
            {results.isSignificant && results.lift.relative > 0 && (
              <div className="mt-4 p-3 bg-green-50 rounded-lg">
                <p className="text-sm font-medium text-green-900">Projected Impact</p>
                <div className="grid grid-cols-2 gap-4 mt-2">
                  <div>
                    <p className="text-xs text-green-700">Monthly</p>
                    <p className="font-bold text-green-900">
                      +${results.projectedImpact.monthly.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-green-700">Annual</p>
                    <p className="font-bold text-green-900">
                      +${results.projectedImpact.annual.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <FlaskConical className="h-6 w-6 text-purple-500" />
                A/B Testing Framework
              </CardTitle>
              <CardDescription>
                Data-driven optimization through controlled experiments
              </CardDescription>
            </div>
            <Button className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">
              <Play className="h-4 w-4 mr-2" />
              New Test
            </Button>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active">
            <FlaskConical className="h-4 w-4 mr-2" />
            Active Tests ({activeTests.length})
          </TabsTrigger>
          <TabsTrigger value="ideas">
            <Lightbulb className="h-4 w-4 mr-2" />
            Test Ideas ({testIdeas.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            <CheckCircle className="h-4 w-4 mr-2" />
            Completed ({completedTests.length})
          </TabsTrigger>
        </TabsList>

        {/* Active Tests */}
        <TabsContent value="active" className="space-y-4">
          {activeTests.length === 0 ? (
            <Alert>
              <AlertDescription>No active tests. Start a new test from the ideas tab.</AlertDescription>
            </Alert>
          ) : (
            <>
              {/* Test List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeTests.map((test) => (
                  <Card 
                    key={test.id}
                    className={`cursor-pointer ${selectedTest?.id === test.id ? 'ring-2 ring-purple-400' : ''}`}
                    onClick={() => setSelectedTest(test)}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm">{test.name}</CardTitle>
                        <Badge className={getStatusColor(test.status)}>
                          {test.status}
                        </Badge>
                      </div>
                      <CardDescription>{test.hypothesis}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">Sample Progress</span>
                          <span className="font-medium">{test.sampleSize.percentage}%</span>
                        </div>
                        <Progress value={test.sampleSize.percentage} className="h-2" />
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <p className="text-gray-500">Visitors</p>
                            <p className="font-medium">{test.sampleSize.current}</p>
                          </div>
                          <div>
                            <p className="text-gray-500">Required</p>
                            <p className="font-medium">{test.sampleSize.required}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {test.status === 'running' ? (
                            <Button size="sm" variant="outline" onClick={() => handleTestAction(test, 'pause')}>
                              <Pause className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button size="sm" variant="outline" onClick={() => handleTestAction(test, 'start')}>
                              <Play className="h-4 w-4" />
                            </Button>
                          )}
                          <Button size="sm" variant="outline" onClick={() => handleTestAction(test, 'stop')}>
                            <StopCircle className="h-4 w-4" />
                          </Button>
                          <Button size="sm" className="flex-1">
                            View Details
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Selected Test Results */}
              {selectedTest && (
                <>
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <BarChart className="h-5 w-5" />
                    Test Results: {selectedTest.name}
                  </h3>
                  {renderTestResults(selectedTest)}
                </>
              )}
            </>
          )}
        </TabsContent>

        {/* Test Ideas */}
        <TabsContent value="ideas" className="space-y-4">
          <Alert className="border-blue-200 bg-blue-50">
            <Zap className="h-4 w-4" />
            <AlertTitle>AI-Generated Test Ideas</AlertTitle>
            <AlertDescription>
              These test ideas are prioritized based on expected impact and ease of implementation.
            </AlertDescription>
          </Alert>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {testIdeas.map((idea) => (
              <Card key={idea.id} className={`border ${getPriorityColor(idea.priority)}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-sm">{idea.title}</CardTitle>
                      <CardDescription className="mt-1">{idea.description}</CardDescription>
                    </div>
                    <Badge className={getPriorityColor(idea.priority)}>
                      {idea.priority}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Expected Impact */}
                    <div className="bg-green-50 rounded-lg p-3">
                      <p className="text-xs font-medium text-green-900">Expected Impact</p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-sm text-green-700">{idea.expectedImpact.metric}</span>
                        <Badge className="bg-green-100 text-green-800">
                          <TrendingUp className="h-3 w-3 mr-1" />
                          +{idea.expectedImpact.improvement}%
                        </Badge>
                      </div>
                    </div>

                    {/* Implementation Details */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <p className="text-gray-500">Difficulty</p>
                        <Badge variant="outline">{idea.implementation.difficulty}</Badge>
                      </div>
                      <div>
                        <p className="text-gray-500">Time Required</p>
                        <p className="font-medium">{idea.implementation.timeRequired}</p>
                      </div>
                    </div>

                    {/* Reasoning */}
                    <div className="bg-gray-50 rounded p-2">
                      <p className="text-xs text-gray-600">{idea.reasoning}</p>
                    </div>

                    <Button size="sm" className="w-full">
                      <Play className="h-4 w-4 mr-2" />
                      Start This Test
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Completed Tests */}
        <TabsContent value="completed" className="space-y-4">
          {completedTests.length === 0 ? (
            <Alert>
              <AlertDescription>No completed tests yet.</AlertDescription>
            </Alert>
          ) : (
            <div className="space-y-4">
              {completedTests.map((test) => (
                <Card key={test.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{test.name}</CardTitle>
                        <CardDescription>{test.hypothesis}</CardDescription>
                      </div>
                      {test.winner && (
                        <Badge className="bg-green-100 text-green-800">
                          {test.winner === 'treatment' ? 'Treatment Won' : 
                           test.winner === 'control' ? 'Control Won' : 'No Winner'}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {renderTestResults(test)}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}