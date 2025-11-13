'use client';

import { useAnalyticsStore, useAutoLoadData } from '@/lib/store';
import { MetricsCard } from './metrics-card';
import { SalesChart } from './sales-chart';
import { ProductsTable } from './products-table';
import { ChannelTable } from './channel-table';
import { CompetitiveBenchmarkDashboard } from './competitive-benchmark-dashboard';
import { CEOReportDashboard } from './ceo-report-dashboard';
import { AIRecommendationsDashboard } from './ai-recommendations-dashboard';
import { PredictiveAnalyticsDashboard } from './predictive-analytics-dashboard';
import { ABTestingDashboard } from './ab-testing-dashboard';
import { ProductSEOExporter } from '../tools/product-seo-exporter';
import { YarnSEODashboard } from './yarn-seo-dashboard';
import { SEOHealthDashboard } from './seo-health-dashboard';
import { KeywordOpportunityDashboard } from './keyword-opportunity-dashboard';
import { ProductPageSEODashboard } from './product-page-seo-dashboard';
import { SEOProgressDashboard } from './seo-progress-dashboard';
import { SEOActionCenterDashboard } from './seo-action-center-dashboard';
import { ShopifySetup } from '../setup/shopify-setup';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  RefreshCw,
  Calendar,
  TrendingUp,
  FlaskConical,
  Search,
  Info,
  Instagram,
  Share2,
  BarChart3,
  Target,
  Sparkles,
  Trophy,
  AlertTriangle
} from 'lucide-react';

export function AnalyticsDashboard() {
  const {
    analyticsData,
    isLoading,
    error,
    shopifyConfig,
    refreshData,
    clearCredentials,
    dateRange,
    getChannelByName,
    getTopChannels
  } = useAnalyticsStore();

  // Automatically load data when config exists
  useAutoLoadData();

  // Get Instagram-specific data
  const instagramChannel = getChannelByName('instagram');
  const topChannels = getTopChannels(8);

  // If no Shopify config, show setup
  if (!shopifyConfig) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <ShopifySetup />
      </div>
    );
  }

  // Generate mock chart data for demonstration
  const generateChartData = () => {
    if (!analyticsData) return [];
    
    const days = 7;
    const data = [];
    const baseRevenue = analyticsData.sales.totalRevenue / days;
    const baseOrders = analyticsData.sales.totalOrders / days;
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      data.push({
        date: date.toISOString().split('T')[0],
        revenue: baseRevenue * (0.8 + Math.random() * 0.4),
        orders: Math.floor(baseOrders * (0.8 + Math.random() * 0.4)),
      });
    }
    
    return data;
  };

  const chartData = generateChartData();

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="max-w-lg shadow-xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-red-600 flex items-center gap-2">
              <Package className="h-5 w-5" />
              Connection Error
            </CardTitle>
            <CardDescription>
              We couldn't connect to your Shopify store
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Error Details</AlertTitle>
              <AlertDescription className="text-sm mt-2">
                {error}
              </AlertDescription>
            </Alert>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                <Info className="h-4 w-4" />
                Common Issues
              </h4>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>Invalid or expired access token</li>
                <li>Incorrect shop domain (must end with .myshopify.com)</li>
                <li>Missing required permissions (read_orders, read_products, etc.)</li>
                <li>Network or API connection issues</li>
              </ul>
            </div>

            <div className="flex gap-2">
              <Button onClick={refreshData} variant="outline" className="flex-1">
                <RefreshCw className="h-4 w-4 mr-2" />
                Try Again
              </Button>
              <Button
                onClick={clearCredentials}
                variant="destructive"
                className="flex-1"
              >
                Clear Credentials
              </Button>
            </div>

            <p className="text-xs text-center text-slate-500">
              Clearing credentials will allow you to re-enter your Shopify connection details
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Modern Header */}
      <div className="bg-white/70 backdrop-blur-md border-b border-white/20 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between py-6 gap-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Analytics Hub
                </h1>
                <p className="text-sm text-slate-600">
                  Connected to <span className="font-medium text-slate-800">{shopifyConfig.shop}</span>
                </p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-slate-600 bg-white/60 px-3 py-2 rounded-lg backdrop-blur-sm">
                <Calendar className="h-4 w-4 text-blue-600" />
                <span className="font-medium">
                  {dateRange.start.toLocaleDateString()} - {dateRange.end.toLocaleDateString()}
                </span>
              </div>
              <Button 
                onClick={refreshData} 
                disabled={isLoading}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0 shadow-md"
                size="sm"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh Data
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading && !analyticsData ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="relative">
                <div className="h-16 w-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mx-auto mb-4 animate-pulse"></div>
                <RefreshCw className="h-6 w-6 animate-spin absolute top-5 left-1/2 transform -translate-x-1/2 text-white" />
              </div>
              <p className="text-slate-600 text-lg">Loading your analytics data...</p>
              <p className="text-slate-500 text-sm mt-1">This may take a few moments</p>
            </div>
          </div>
        ) : analyticsData ? (
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4 md:grid-cols-7">
              <TabsTrigger value="overview">
                <BarChart3 className="h-4 w-4 mr-2" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="benchmarks">
                <Trophy className="h-4 w-4 mr-2" />
                Competitive
              </TabsTrigger>
              <TabsTrigger value="ceo-report">
                <Target className="h-4 w-4 mr-2" />
                CEO Report
              </TabsTrigger>
              <TabsTrigger value="ai-recommendations">
                <Sparkles className="h-4 w-4 mr-2" />
                AI Insights
              </TabsTrigger>
              <TabsTrigger value="predictive">
                <TrendingUp className="h-4 w-4 mr-2" />
                Predictive
              </TabsTrigger>
              <TabsTrigger value="ab-testing">
                <FlaskConical className="h-4 w-4 mr-2" />
                A/B Tests
              </TabsTrigger>
              <TabsTrigger value="seo-tools">
                <Search className="h-4 w-4 mr-2" />
                SEO Tools
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-8">
              {/* Hero Section */}
              <div className="text-center py-8">
              <h2 className="text-4xl font-bold text-slate-800 mb-3 flex items-center justify-center gap-3">
                <Sparkles className="h-8 w-8 text-yellow-500" />
                Store Performance Overview
              </h2>
              <p className="text-lg text-slate-600 max-w-3xl mx-auto">
                Discover which traffic sources are driving real sales and optimize your marketing strategy with actionable insights
              </p>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 shadow-lg border-0">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                      <DollarSign className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-green-700">Total Revenue</p>
                      <p className="text-2xl font-bold text-green-800">
                        ${analyticsData.sales.totalRevenue.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-green-600 mt-3">{analyticsData.sales.period}</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200 shadow-lg border-0">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center">
                      <ShoppingCart className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-blue-700">Total Orders</p>
                      <p className="text-2xl font-bold text-blue-800">
                        {analyticsData.sales.totalOrders.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-blue-600 mt-3">All completed orders</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200 shadow-lg border-0">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 bg-gradient-to-br from-purple-500 to-violet-600 rounded-lg flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-purple-700">Avg Order Value</p>
                      <p className="text-2xl font-bold text-purple-800">
                        ${analyticsData.sales.averageOrderValue.toFixed(0)}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-purple-600 mt-3">Revenue per order</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200 shadow-lg border-0">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                      <Users className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-orange-700">Total Customers</p>
                      <p className="text-2xl font-bold text-orange-800">
                        {analyticsData.customers.totalCustomers.toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-orange-600 mt-3">{analyticsData.customers.newCustomers} new customers</p>
                </CardContent>
              </Card>
            </div>

            {/* Instagram Spotlight Section */}
            {instagramChannel && (
              <Card className="bg-gradient-to-br from-pink-50 via-purple-50 to-violet-50 border-pink-200 shadow-xl border-0">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 bg-gradient-to-br from-pink-500 via-purple-500 to-violet-500 rounded-xl flex items-center justify-center shadow-lg">
                        <Instagram className="h-7 w-7 text-white" />
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-slate-800">Instagram Performance</h3>
                        <p className="text-slate-600">Your social media marketing impact</p>
                      </div>
                    </div>
                    <Badge className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-4 py-2 text-sm font-semibold">
                      {instagramChannel.shareOfRevenue.toFixed(1)}% of total revenue
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-pink-200">
                      <div className="flex items-center gap-2 mb-2">
                        <DollarSign className="h-5 w-5 text-pink-600" />
                        <span className="font-medium text-slate-700">Revenue</span>
                      </div>
                      <p className="text-2xl font-bold text-slate-800">${instagramChannel.revenue.toLocaleString()}</p>
                      <p className="text-sm text-slate-600">{instagramChannel.shareOfRevenue.toFixed(1)}% of total</p>
                    </div>

                    <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-pink-200">
                      <div className="flex items-center gap-2 mb-2">
                        <ShoppingCart className="h-5 w-5 text-purple-600" />
                        <span className="font-medium text-slate-700">Orders</span>
                      </div>
                      <p className="text-2xl font-bold text-slate-800">{instagramChannel.orders}</p>
                      <p className="text-sm text-slate-600">${instagramChannel.averageOrderValue.toFixed(0)} avg order</p>
                    </div>

                    <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-pink-200">
                      <div className="flex items-center gap-2 mb-2">
                        <Users className="h-5 w-5 text-violet-600" />
                        <span className="font-medium text-slate-700">Customers</span>
                      </div>
                      <p className="text-2xl font-bold text-slate-800">
                        {instagramChannel.newCustomers + instagramChannel.returningCustomers}
                      </p>
                      <p className="text-sm text-slate-600">
                        {instagramChannel.newCustomers} new, {instagramChannel.returningCustomers} returning
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3 text-xl">
                    <div className="h-8 w-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                      <TrendingUp className="h-4 w-4 text-white" />
                    </div>
                    Sales Trend (Last 7 Days)
                  </CardTitle>
                  <CardDescription>Track your daily performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <SalesChart 
                    data={chartData}
                    title=""
                    type="line"
                  />
                </CardContent>
              </Card>
              
              <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-3 text-xl">
                    <div className="h-8 w-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                      <Users className="h-4 w-4 text-white" />
                    </div>
                    Customer Insights
                  </CardTitle>
                  <CardDescription>Understand your customer base</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                      <span className="font-medium text-green-800">New Customers</span>
                      <Badge className="bg-green-500 text-white">
                        {analyticsData.customers.newCustomers}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border border-blue-200">
                      <span className="font-medium text-blue-800">Returning Customers</span>
                      <Badge className="bg-blue-500 text-white">
                        {analyticsData.customers.returningCustomers}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                      <span className="font-medium text-purple-800">Avg. Lifetime Value</span>
                      <span className="text-lg font-bold text-purple-700">
                        ${analyticsData.customers.averageLifetimeValue.toFixed(2)}
                      </span>
                    </div>
                    <div className="pt-2">
                      <h4 className="font-medium mb-3 text-slate-700">Top Locations</h4>
                      <div className="space-y-2">
                        {analyticsData.customers.topLocations.slice(0, 3).map((location, index) => (
                          <div key={index} className="flex justify-between items-center text-sm p-3 bg-slate-50 rounded border">
                            <span className="font-medium text-slate-700">{location.country}</span>
                            <span className="text-slate-500">{location.count} orders</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Channel Attribution Table */}
            {topChannels.length > 0 && (
              <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
                      <Share2 className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl font-bold text-slate-800">
                        Traffic Source Performance
                      </CardTitle>
                      <CardDescription className="text-slate-600">
                        Discover which channels are driving the most revenue for your business
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <ChannelTable channels={topChannels} />
                </CardContent>
              </Card>
            )}

            {/* Products Table */}
            <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                    <Package className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-bold text-slate-800">
                      Product Performance
                    </CardTitle>
                    <CardDescription className="text-slate-600">
                      Analyze your top-performing products and inventory levels
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <ProductsTable 
                  products={analyticsData.products}
                  title=""
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="benchmarks" className="space-y-4">
            <CompetitiveBenchmarkDashboard 
              storeMetrics={{
                conversionRate: (analyticsData.sales.totalOrders / 1000) * 100, // Simplified conversion rate
                averageOrderValue: analyticsData.sales.averageOrderValue,
                bounceRate: 45, // Placeholder - would come from analytics
                pageLoadTime: 2.5, // Placeholder
                returnCustomerRate: analyticsData.customers.returningCustomers 
                  ? (analyticsData.customers.returningCustomers / analyticsData.customers.totalCustomers) * 100
                  : 20,
                emailOpenRate: 22, // Placeholder
                socialEngagementRate: 1.5, // Placeholder
                cartAbandonmentRate: 68 // Placeholder
              }}
            />
          </TabsContent>

          <TabsContent value="ceo-report" className="space-y-4">
            <CEOReportDashboard />
          </TabsContent>

          <TabsContent value="ai-recommendations" className="space-y-4">
            <AIRecommendationsDashboard />
          </TabsContent>
          
          <TabsContent value="predictive" className="space-y-4">
            <PredictiveAnalyticsDashboard />
          </TabsContent>
          
          <TabsContent value="ab-testing" className="space-y-4">
            <ABTestingDashboard />
          </TabsContent>
          
          <TabsContent value="seo-tools" className="space-y-4">
            <Tabs defaultValue="action-center" className="space-y-4">
              <TabsList className="grid w-full grid-cols-7">
                <TabsTrigger value="action-center" className="text-xs">
                  ⚡ Action Center
                </TabsTrigger>
                <TabsTrigger value="seo-health" className="text-xs">
                  🚦 Health
                </TabsTrigger>
                <TabsTrigger value="keywords" className="text-xs">
                  🔍 Keywords
                </TabsTrigger>
                <TabsTrigger value="product-pages" className="text-xs">
                  📄 Products
                </TabsTrigger>
                <TabsTrigger value="progress" className="text-xs">
                  📈 Progress
                </TabsTrigger>
                <TabsTrigger value="yarn-optimizer" className="text-xs">
                  🧶 Yarn Tools
                </TabsTrigger>
                <TabsTrigger value="product-analyzer" className="text-xs">
                  📊 Analysis
                </TabsTrigger>
              </TabsList>

              <TabsContent value="action-center">
                <SEOActionCenterDashboard />
              </TabsContent>

              <TabsContent value="seo-health">
                <SEOHealthDashboard />
              </TabsContent>
              
              <TabsContent value="keywords">
                <KeywordOpportunityDashboard />
              </TabsContent>
              
              <TabsContent value="product-pages">
                <ProductPageSEODashboard />
              </TabsContent>
              
              <TabsContent value="progress">
                <SEOProgressDashboard currentSEOScore={analyticsData} />
              </TabsContent>
              
              <TabsContent value="yarn-optimizer">
                <YarnSEODashboard />
              </TabsContent>
              
              <TabsContent value="product-analyzer">
                <div className="space-y-6">
                  <div className="text-center py-8">
                    <h2 className="text-3xl font-bold text-slate-800 mb-3">
                      Product SEO Analysis
                    </h2>
                    <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                      Analyze your product catalog to identify SEO opportunities and export detailed reports
                    </p>
                  </div>
                  
                  <ProductSEOExporter />
                </div>
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>
        ) : (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <div className="h-16 w-16 bg-gradient-to-br from-slate-300 to-slate-400 rounded-full mx-auto mb-6 flex items-center justify-center">
                <Package className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-slate-700 mb-3">No Data Available</h3>
              <p className="text-slate-600 mb-6">
                We couldn't find any analytics data for your store. This might be because you're just getting started.
              </p>
              <Button 
                onClick={refreshData}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Data
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}