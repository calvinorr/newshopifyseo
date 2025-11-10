'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Users,
  Package,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  UserX,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';
import { 
  predictiveAnalytics,
  type CLVPrediction,
  type ChurnPrediction,
  type DemandForecast,
  type RevenueForecast,
  type CustomerProfile
} from '@/lib/predictive-analytics';
import { useAnalyticsStore } from '@/lib/store';

export function PredictiveAnalyticsDashboard() {
  const [clvPredictions, setClvPredictions] = useState<CLVPrediction[]>([]);
  const [churnPredictions, setChurnPredictions] = useState<ChurnPrediction[]>([]);
  const [demandForecasts, setDemandForecasts] = useState<DemandForecast[]>([]);
  const [revenueForecast, setRevenueForecast] = useState<RevenueForecast | null>(null);
  const [loading, setLoading] = useState(true);
  const { analyticsData } = useAnalyticsStore();

  useEffect(() => {
    if (analyticsData) {
      generatePredictions();
    }
  }, [analyticsData]);

  const generatePredictions = async () => {
    if (!analyticsData) return;
    
    setLoading(true);
    try {
      // Generate customer profiles from analytics data
      const customerProfiles = generateCustomerProfiles(analyticsData);
      
      // Generate CLV predictions for top customers
      const clvResults = await Promise.all(
        customerProfiles.slice(0, 10).map(customer => 
          predictiveAnalytics.predictCustomerLifetimeValue(customer)
        )
      );
      setClvPredictions(clvResults);
      
      // Generate churn predictions for at-risk customers
      const churnResults = await Promise.all(
        customerProfiles
          .filter(c => c.daysSinceLastOrder > 30)
          .slice(0, 10)
          .map(customer => predictiveAnalytics.predictChurn(customer))
      );
      setChurnPredictions(churnResults.sort((a, b) => b.churnProbability - a.churnProbability));
      
      // Generate demand forecasts for top products
      const demandResults = await Promise.all(
        analyticsData.products.slice(0, 5).map(product => 
          predictiveAnalytics.forecastDemand(
            product.id,
            product.title, // Use title instead of name
            generateSalesHistory(product),
            Math.floor(Math.random() * 100) + 50 // Mock current stock
          )
        )
      );
      setDemandForecasts(demandResults);
      
      // Generate revenue forecast
      const revenueHistory = generateRevenueHistory(analyticsData);
      const revResult = await predictiveAnalytics.forecastRevenue(
        revenueHistory,
        'Next 30 Days'
      );
      setRevenueForecast(revResult);
      
    } catch (error) {
      console.error('Failed to generate predictions:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to generate customer profiles from analytics data
  const generateCustomerProfiles = (data: Record<string, any>): CustomerProfile[] => {
    // Mock customer profiles based on analytics data
    const profiles: CustomerProfile[] = [];
    const customerMap = new Map();
    
    // Aggregate order data by customer
    data.recentOrders?.forEach((order: Record<string, any>) => {
      const email = order.customer?.email || `customer${Math.floor(Math.random() * 1000)}@example.com`;
      if (!customerMap.has(email)) {
        customerMap.set(email, {
          orders: [],
          totalSpent: 0,
          firstOrderDate: new Date(order.created_at),
          lastOrderDate: new Date(order.created_at)
        });
      }
      const customer = customerMap.get(email);
      customer.orders.push(order);
      customer.totalSpent += parseFloat(order.total_price || 0);
      const orderDate = new Date(order.created_at);
      if (orderDate < customer.firstOrderDate) customer.firstOrderDate = orderDate;
      if (orderDate > customer.lastOrderDate) customer.lastOrderDate = orderDate;
    });
    
    // Convert to CustomerProfile format
    customerMap.forEach((data, email) => {
      const daysSinceLastOrder = Math.floor(
        (new Date().getTime() - data.lastOrderDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      const monthsSinceFirst = Math.max(1, 
        (new Date().getFullYear() - data.firstOrderDate.getFullYear()) * 12 +
        (new Date().getMonth() - data.firstOrderDate.getMonth())
      );
      
      profiles.push({
        id: email,
        email,
        totalOrders: data.orders.length,
        totalSpent: data.totalSpent,
        firstOrderDate: data.firstOrderDate,
        lastOrderDate: data.lastOrderDate,
        daysSinceLastOrder,
        averageOrderValue: data.totalSpent / data.orders.length,
        orderFrequency: data.orders.length / monthsSinceFirst,
        productsPerOrder: 2.5, // Mock value
        returnsCount: Math.floor(Math.random() * 2),
        favoriteCategories: ['Electronics', 'Accessories']
      });
    });
    
    return profiles;
  };

  // Generate sales history for demand forecasting
  const generateSalesHistory = (_product: Record<string, any>) => {
    const history = [];
    for (let i = 30; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      history.push({
        date,
        quantity: Math.floor(Math.random() * 10) + 1
      });
    }
    return history;
  };

  // Generate revenue history
  const generateRevenueHistory = (data: Record<string, any>) => {
    const history = [];
    for (let i = 30; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      history.push({
        date,
        amount: data.revenue * (0.8 + Math.random() * 0.4) / 30 // Daily revenue with variation
      });
    }
    return history;
  };

  const getSegmentColor = (segment: CLVPrediction['segment']) => {
    switch (segment) {
      case 'champion': return 'bg-purple-100 text-purple-800';
      case 'loyal': return 'bg-blue-100 text-blue-800';
      case 'potential': return 'bg-green-100 text-green-800';
      case 'new': return 'bg-yellow-100 text-yellow-800';
      case 'at-risk': return 'bg-orange-100 text-orange-800';
      case 'lost': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getChurnRiskColor = (risk: ChurnPrediction['churnRisk']) => {
    switch (risk) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getStockRiskIcon = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'high': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'medium': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'low': return <CheckCircle className="h-4 w-4 text-green-500" />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-64 bg-gray-200 rounded-lg"></div>
            <div className="h-64 bg-gray-200 rounded-lg"></div>
            <div className="h-64 bg-gray-200 rounded-lg"></div>
            <div className="h-64 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Revenue Forecast */}
      {revenueForecast && (
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-0">
          <CardHeader>
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-purple-500" />
              Revenue Forecast
            </CardTitle>
            <CardDescription>AI-powered revenue predictions for planning</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-gray-600">Predicted Revenue ({revenueForecast.period})</p>
                <p className="text-2xl font-bold text-purple-700">
                  ${revenueForecast.predicted.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  ${revenueForecast.confidenceInterval.lower.toLocaleString()} - 
                  ${revenueForecast.confidenceInterval.upper.toLocaleString()}
                </p>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-gray-600">Key Drivers</p>
                <div className="space-y-1 mt-2">
                  {revenueForecast.drivers.map((driver, idx) => (
                    <div key={idx} className="flex items-center justify-between text-sm">
                      <span>{driver.factor}</span>
                      <Badge variant={driver.direction === 'positive' ? 'default' : 'destructive'}>
                        {driver.direction === 'positive' ? '+' : ''}{driver.impact.toFixed(1)}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-gray-600">Risk Factors</p>
                {revenueForecast.risks.length > 0 ? (
                  <ul className="text-xs text-red-600 space-y-1 mt-2">
                    {revenueForecast.risks.map((risk, idx) => (
                      <li key={idx} className="flex items-start gap-1">
                        <AlertTriangle className="h-3 w-3 mt-0.5" />
                        {risk}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-green-600 mt-2 flex items-center gap-1">
                    <CheckCircle className="h-4 w-4" />
                    No significant risks detected
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Customer Lifetime Value Predictions */}
      <div>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Users className="h-5 w-5" />
          Customer Lifetime Value Predictions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {clvPredictions.slice(0, 4).map((prediction) => (
            <Card key={prediction.customerId}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm truncate">{prediction.customerId}</CardTitle>
                  <Badge className={getSegmentColor(prediction.segment)}>
                    {prediction.segment}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Predicted CLV</span>
                    <span className="text-xl font-bold">${prediction.predictedCLV.toFixed(0)}</span>
                  </div>
                  <Progress value={prediction.confidence * 100} className="h-2" />
                  <p className="text-xs text-gray-500">
                    {(prediction.confidence * 100).toFixed(0)}% confidence
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-gray-500">Current Value</p>
                      <p className="font-medium">${prediction.currentValue.toFixed(0)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Future Value</p>
                      <p className="font-medium text-green-600">
                        +${prediction.predictedFutureValue.toFixed(0)}
                      </p>
                    </div>
                  </div>
                  <div className="pt-2 border-t">
                    <p className="text-xs font-medium mb-1">Recommended Actions:</p>
                    <ul className="text-xs text-gray-600 space-y-0.5">
                      {prediction.recommendedActions.slice(0, 2).map((action, idx) => (
                        <li key={idx}>• {action}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Churn Predictions */}
      <div>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <UserX className="h-5 w-5" />
          Churn Risk Analysis
        </h3>
        <Alert className="mb-4 border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Immediate Action Required</AlertTitle>
          <AlertDescription>
            {churnPredictions.filter(p => p.churnRisk === 'critical').length} customers at critical risk. 
            Act now to retain ${churnPredictions.filter(p => p.churnRisk === 'critical')
              .reduce((sum, p) => sum + p.retentionValue, 0).toFixed(0)} in annual revenue.
          </AlertDescription>
        </Alert>
        <div className="space-y-3">
          {churnPredictions.slice(0, 5).map((prediction) => (
            <Card key={prediction.customerId} className="border-l-4" style={{
              borderLeftColor: getChurnRiskColor(prediction.churnRisk)
            }}>
              <CardContent className="pt-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium truncate">{prediction.customerId}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="destructive">
                        {prediction.churnProbability.toFixed(0)}% churn risk
                      </Badge>
                      <Badge variant="outline">
                        ~{prediction.daysUntilChurn} days
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Annual Value</p>
                    <p className="font-bold">${prediction.retentionValue.toFixed(0)}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="bg-gray-50 rounded p-2">
                    <p className="text-xs font-medium mb-1">Risk Factors:</p>
                    <ul className="text-xs text-gray-600">
                      {prediction.reasons.slice(0, 2).map((reason, idx) => (
                        <li key={idx}>• {reason}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-blue-50 rounded p-2">
                    <p className="text-xs font-medium mb-1">Prevention Strategy:</p>
                    <p className="text-xs text-blue-700">
                      {prediction.preventionStrategies[0]}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Demand Forecasts */}
      <div>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Package className="h-5 w-5" />
          Inventory Demand Forecasting
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {demandForecasts.map((forecast) => (
            <Card key={forecast.productId}>
              <CardHeader>
                <CardTitle className="text-sm truncate">{forecast.productName}</CardTitle>
                <CardDescription className="flex items-center gap-2">
                  Current Stock: {forecast.currentStock} units
                  {getStockRiskIcon(forecast.recommendations.stockoutRisk)}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-gray-50 rounded p-2">
                      <p className="text-xs text-gray-500">7 Days</p>
                      <p className="font-bold">{forecast.predictions.next7Days}</p>
                    </div>
                    <div className="bg-gray-50 rounded p-2">
                      <p className="text-xs text-gray-500">30 Days</p>
                      <p className="font-bold">{forecast.predictions.next30Days}</p>
                    </div>
                    <div className="bg-gray-50 rounded p-2">
                      <p className="text-xs text-gray-500">90 Days</p>
                      <p className="font-bold">{forecast.predictions.next90Days}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Trend</span>
                    <Badge variant={
                      forecast.seasonalFactors.trend === 'increasing' ? 'default' :
                      forecast.seasonalFactors.trend === 'decreasing' ? 'destructive' : 'secondary'
                    }>
                      {forecast.seasonalFactors.trend === 'increasing' && <ArrowUp className="h-3 w-3 mr-1" />}
                      {forecast.seasonalFactors.trend === 'decreasing' && <ArrowDown className="h-3 w-3 mr-1" />}
                      {forecast.seasonalFactors.trend === 'stable' && <Minus className="h-3 w-3 mr-1" />}
                      {forecast.seasonalFactors.trend}
                    </Badge>
                  </div>
                  
                  <div className="border-t pt-2">
                    <p className="text-xs font-medium mb-1">Recommendations:</p>
                    <div className="text-xs text-gray-600 space-y-1">
                      <p>• Reorder at {forecast.recommendations.reorderPoint} units</p>
                      <p>• Order quantity: {forecast.recommendations.reorderQuantity} units</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}