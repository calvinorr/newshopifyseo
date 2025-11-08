'use client';

import { useAnalyticsStore } from '@/lib/store';
import { MetricsCard } from './metrics-card';
import { SalesChart } from './sales-chart';
import { ProductsTable } from './products-table';
import { ShopifySetup } from '../setup/shopify-setup';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Package, 
  RefreshCw,
  Calendar,
  TrendingUp
} from 'lucide-react';

export function AnalyticsDashboard() {
  const {
    analyticsData,
    isLoading,
    error,
    shopifyConfig,
    refreshData,
    dateRange
  } = useAnalyticsStore();

  // If no Shopify config, show setup
  if (!shopifyConfig) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <Button onClick={refreshData} variant="outline">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Shopify Analytics
              </h1>
              <p className="text-sm text-gray-500">
                Connected to {shopifyConfig.shop}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Calendar className="h-4 w-4" />
                <span>
                  {dateRange.start.toLocaleDateString()} - {dateRange.end.toLocaleDateString()}
                </span>
              </div>
              <Button 
                onClick={refreshData} 
                disabled={isLoading}
                variant="outline"
                size="sm"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading && !analyticsData ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-gray-400" />
              <p className="text-gray-500">Loading analytics data...</p>
            </div>
          </div>
        ) : analyticsData ? (
          <div className="space-y-8">
            {/* Metrics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricsCard
                title="Total Revenue"
                value={analyticsData.sales.totalRevenue}
                format="currency"
                icon={<DollarSign className="h-4 w-4" />}
                description={`Period: ${analyticsData.sales.period}`}
              />
              <MetricsCard
                title="Total Orders"
                value={analyticsData.sales.totalOrders}
                format="number"
                icon={<ShoppingCart className="h-4 w-4" />}
                description="All completed orders"
              />
              <MetricsCard
                title="Average Order Value"
                value={analyticsData.sales.averageOrderValue}
                format="currency"
                icon={<TrendingUp className="h-4 w-4" />}
                description="Revenue per order"
              />
              <MetricsCard
                title="Total Customers"
                value={analyticsData.customers.totalCustomers}
                format="number"
                icon={<Users className="h-4 w-4" />}
                description={`${analyticsData.customers.newCustomers} new customers`}
              />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <SalesChart 
                data={chartData}
                title="Sales Trend (Last 7 Days)"
                type="line"
              />
              <Card>
                <CardHeader>
                  <CardTitle>Customer Insights</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">New Customers</span>
                      <Badge variant="default">
                        {analyticsData.customers.newCustomers}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Returning Customers</span>
                      <Badge variant="secondary">
                        {analyticsData.customers.returningCustomers}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Avg. Lifetime Value</span>
                      <span className="text-sm font-bold">
                        ${analyticsData.customers.averageLifetimeValue.toFixed(2)}
                      </span>
                    </div>
                    <div className="pt-4">
                      <h4 className="text-sm font-medium mb-2">Top Locations</h4>
                      <div className="space-y-2">
                        {analyticsData.customers.topLocations.slice(0, 3).map((location, index) => (
                          <div key={index} className="flex justify-between items-center text-sm">
                            <span>{location.country}</span>
                            <span className="text-muted-foreground">{location.count} orders</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Products Table */}
            <ProductsTable 
              products={analyticsData.products}
              title="Product Performance"
            />
          </div>
        ) : (
          <div className="text-center py-12">
            <Package className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
            <p className="text-gray-500 mb-4">
              We couldn&apos;t find any analytics data for your store.
            </p>
            <Button onClick={refreshData}>
              Refresh Data
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}