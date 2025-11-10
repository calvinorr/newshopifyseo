'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Camera,
  FileText,
  Tag,
  Target,
  Clock,
  TrendingUp,
  Sparkles,
  CheckCircle,
  AlertTriangle,
  Zap,
  Package,
  PenTool,
  Image
} from 'lucide-react';
import { yarnSEOOptimizer } from '@/lib/yarn-seo-optimizer';

export function YarnSEODashboard() {
  const [selectedWeek, setSelectedWeek] = useState(1);

  // Your actual analysis data
  const analysisData = {
    totalProducts: 250,
    averageSEOScore: 77,
    commonIssues: {
      'Description could be longer': 224,
      'Add more images': 249,
      'Missing product category': 76,
      'Description too short': 18,
      'Title too short': 24
    }
  };

  const bulkRecommendations = yarnSEOOptimizer.generateBulkRecommendations([]);
  const actionPlan = yarnSEOOptimizer.generateActionPlan(analysisData);
  const photographyChecklist = yarnSEOOptimizer.getPhotographyChecklist();

  const getIssueColor = (count: number) => {
    if (count > 200) return 'text-red-600';
    if (count > 100) return 'text-orange-600';
    if (count > 50) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return 'bg-red-100 text-red-800 border-red-200';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'LOW': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                🧶 Yarn SEO Optimizer
              </CardTitle>
              <CardDescription>
                Specialized SEO tools for hand-dyed yarn businesses
              </CardDescription>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-purple-700">77%</p>
              <p className="text-sm text-gray-600">Avg SEO Score</p>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Package className="h-8 w-8 mx-auto mb-2 text-purple-500" />
            <p className="text-2xl font-bold">{analysisData.totalProducts}</p>
            <p className="text-sm text-gray-600">Total Products</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-orange-500" />
            <p className="text-2xl font-bold">224</p>
            <p className="text-sm text-gray-600">Need Longer Descriptions</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Camera className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <p className="text-2xl font-bold">249</p>
            <p className="text-sm text-gray-600">Need More Images</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Target className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <p className="text-2xl font-bold">76</p>
            <p className="text-sm text-gray-600">Missing Categories</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="action-plan" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="action-plan">
            <Target className="h-4 w-4 mr-2" />
            Action Plan
          </TabsTrigger>
          <TabsTrigger value="bulk-fixes">
            <Zap className="h-4 w-4 mr-2" />
            Bulk Fixes
          </TabsTrigger>
          <TabsTrigger value="photography">
            <Camera className="h-4 w-4 mr-2" />
            Photography
          </TabsTrigger>
          <TabsTrigger value="templates">
            <FileText className="h-4 w-4 mr-2" />
            Templates
          </TabsTrigger>
        </TabsList>

        {/* 4-Week Action Plan */}
        <TabsContent value="action-plan" className="space-y-4">
          <Alert className="border-blue-200 bg-blue-50">
            <Target className="h-4 w-4" />
            <AlertTitle>Your 4-Week Yarn SEO Improvement Plan</AlertTitle>
            <AlertDescription>
              Based on your 250 product analysis, here's a prioritized plan to improve your SEO systematically.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            {actionPlan.map((week) => (
              <Card 
                key={week.week}
                className={`cursor-pointer transition-all ${
                  selectedWeek === week.week ? 'ring-2 ring-purple-400' : ''
                }`}
                onClick={() => setSelectedWeek(week.week)}
              >
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Badge className="bg-purple-100 text-purple-800">
                          Week {week.week}
                        </Badge>
                        {week.focus}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {week.expectedResult}
                      </CardDescription>
                    </div>
                    {selectedWeek === week.week && (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    )}
                  </div>
                </CardHeader>
                
                {selectedWeek === week.week && (
                  <CardContent>
                    <h4 className="font-medium mb-2">Tasks for this week:</h4>
                    <ul className="space-y-2">
                      {week.tasks.map((task, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <div className="h-4 w-4 rounded border border-gray-300 mt-0.5 flex-shrink-0"></div>
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Bulk Optimization Opportunities */}
        <TabsContent value="bulk-fixes" className="space-y-4">
          <Alert className="border-orange-200 bg-orange-50">
            <Zap className="h-4 w-4" />
            <AlertTitle>High-Impact Bulk Fixes</AlertTitle>
            <AlertDescription>
              These fixes can be applied to multiple products at once for maximum efficiency.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            {bulkRecommendations.map((rec, idx) => (
              <Card key={idx} className={`border ${getPriorityColor(rec.priority)}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={getPriorityColor(rec.priority)}>
                          {rec.priority} PRIORITY
                        </Badge>
                        <Badge variant="outline">
                          {rec.affectedProducts} products
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{rec.issue}</CardTitle>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="bg-white rounded-lg p-3">
                      <p className="font-medium text-sm text-green-900 mb-1">Bulk Solution:</p>
                      <p className="text-sm text-green-700">{rec.bulkSolution}</p>
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>Time needed: {rec.timeEstimate}</span>
                      </div>
                      <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
                        Start This Fix
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Photography Guide */}
        <TabsContent value="photography" className="space-y-4">
          <Alert className="border-blue-200 bg-blue-50">
            <Camera className="h-4 w-4" />
            <AlertTitle>Yarn Photography Checklist</AlertTitle>
            <AlertDescription>
              249 of your products need more images. Use this guide to create compelling product photos.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {photographyChecklist.map((item, idx) => (
              <Card key={idx} className="border border-blue-200">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Image className="h-4 w-4" />
                    {item.shot}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Purpose: </span>
                      <span className="text-gray-700">{item.purpose}</span>
                    </div>
                    <div>
                      <span className="font-medium">SEO Value: </span>
                      <span className="text-green-700">{item.seoValue}</span>
                    </div>
                    <div className="bg-yellow-50 p-2 rounded">
                      <span className="font-medium">💡 Tip: </span>
                      <span className="text-yellow-800">{item.tip}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4">
              <h4 className="font-medium text-green-900 mb-2">📸 Photography Session Plan</h4>
              <p className="text-sm text-green-700 mb-3">
                For maximum efficiency, plan a dedicated photography session. Set up once, shoot multiple products.
              </p>
              <ul className="text-sm text-green-700 space-y-1">
                <li>• Set up consistent lighting and backdrop</li>
                <li>• Photograph 10-15 products per session</li>
                <li>• Take all 5 shot types for each product</li>
                <li>• Edit and upload in batches</li>
              </ul>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Description Templates */}
        <TabsContent value="templates" className="space-y-4">
          <Alert className="border-purple-200 bg-purple-50">
            <PenTool className="h-4 w-4" />
            <AlertTitle>Yarn Description Templates</AlertTitle>
            <AlertDescription>
              224 products need longer descriptions. Use these templates to create compelling, SEO-friendly content.
            </AlertDescription>
          </Alert>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">✨ Enhanced Yarn Description Template</CardTitle>
              <CardDescription>
                Expand your current descriptions using this proven template
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 p-4 rounded-lg text-sm font-mono">
                <p className="font-bold text-purple-700 mb-2">[PRODUCT NAME] - [FIBER BLEND] Hand-Dyed Yarn</p>
                
                <p className="text-green-700 mb-2">🌿 ARTISAN STORY</p>
                <p className="mb-3">Hand-dyed with [DYE SOURCE], this gorgeous [COLOR] captures [INSPIRATION]. Each skein is unique, making your project truly one-of-a-kind.</p>
                
                <p className="text-blue-700 mb-2">🧶 YARN DETAILS</p>
                <p className="mb-1">• Fiber: [CONTENT]</p>
                <p className="mb-1">• Weight: [WEIGHT CLASS]</p>
                <p className="mb-1">• Yardage: [METERS/YARDS]</p>
                <p className="mb-3">• Weight: [GRAMS]</p>
                
                <p className="text-orange-700 mb-2">✨ PERFECT FOR</p>
                <p className="mb-1">• [PROJECT TYPE 1]</p>
                <p className="mb-1">• [PROJECT TYPE 2]</p>
                <p className="mb-3">• [PROJECT TYPE 3]</p>
                
                <p className="text-teal-700 mb-2">🌱 CARE & SUSTAINABILITY</p>
                <p className="mb-3">[CARE INSTRUCTIONS]. Our natural dyes are eco-friendly and colorfast when cared for properly.</p>
                
                <p className="text-pink-700 mb-2">💡 INSPIRATION</p>
                <p>This colorway was inspired by [STORY]. Consider pairing with [SUGGESTIONS].</p>
              </div>
              
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="font-medium text-sm mb-2">Current Average:</p>
                  <div className="bg-red-100 p-3 rounded">
                    <p className="text-red-800 text-sm">~150 characters</p>
                    <p className="text-xs text-red-600">Too short for good SEO</p>
                  </div>
                </div>
                <div>
                  <p className="font-medium text-sm mb-2">With Template:</p>
                  <div className="bg-green-100 p-3 rounded">
                    <p className="text-green-800 text-sm">~800 characters</p>
                    <p className="text-xs text-green-600">Optimal for search + conversion</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">🏷️ Title Optimization Examples</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="font-medium text-sm text-red-700 mb-1">❌ Current Style:</p>
                  <p className="bg-red-50 p-2 rounded text-sm">"Alpaca Silk - Brittany Blue"</p>
                </div>
                <div>
                  <p className="font-medium text-sm text-green-700 mb-1">✅ SEO Optimized:</p>
                  <div className="space-y-1">
                    <p className="bg-green-50 p-2 rounded text-sm">"Hand-Dyed Alpaca Silk Yarn - Brittany Blue Lace Weight"</p>
                    <p className="bg-green-50 p-2 rounded text-sm">"Brittany Blue Hand-Dyed Yarn | Natural Alpaca Silk | Artisan Lace Weight"</p>
                    <p className="bg-green-50 p-2 rounded text-sm">"Natural Dyed Alpaca Silk - Brittany Blue Luxury Yarn for Knitting"</p>
                  </div>
                </div>
                <div className="bg-blue-50 p-3 rounded">
                  <p className="text-blue-800 text-sm">
                    <strong>SEO Keywords Added:</strong> hand-dyed, yarn, natural, artisan, luxury, knitting
                  </p>
                  <p className="text-blue-700 text-xs mt-1">
                    Targets "hand dyed yarn" (12K monthly searches)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}