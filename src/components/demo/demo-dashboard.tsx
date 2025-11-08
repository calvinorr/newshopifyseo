'use client';

import { MetricsCard } from '../dashboard/metrics-card';
import { SalesChart } from '../dashboard/sales-chart';
import { ProductsTable } from '../dashboard/products-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  DollarSign, 
  ShoppingCart, 
  Users, 
  Package, 
  Calendar,
  TrendingUp,
  ArrowLeft,
  Eye
} from 'lucide-react';

interface DemoDashboardProps {
  onBack: () => void;
}

export function DemoDashboard({ onBack }: DemoDashboardProps) {
  // Mock analytics data for demo
  const mockAnalyticsData = {
    sales: {
      totalRevenue: 45678.90,
      totalOrders: 234,
      averageOrderValue: 195.25,
      period: "Last 30 days"
    },
    customers: {
      totalCustomers: 1456,
      newCustomers: 89,
      returningCustomers: 145,
      averageLifetimeValue: 487.65,
      topLocations: [
        { country: "United States", count: 156 },
        { country: "Canada", count: 89 },
        { country: "United Kingdom", count: 67 },
        { country: "Australia", count: 45 },
        { country: "Germany", count: 34 }
      ]
    },
    products: [
      {
        id: "1",
        title: "Premium Wireless Headphones",
        sales: 89,
        revenue: 8900.00,
        inventory: 45,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&h=100&fit=crop&crop=center"
      },
      {
        id: "2", 
        title: "Smart Fitness Watch",
        sales: 67,
        revenue: 13400.00,
        inventory: 23,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop&crop=center"
      },
      {
        id: "3",
        title: "Organic Coffee Blend",
        sales: 156,
        revenue: 3120.00,
        inventory: 234,
        image: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=100&h=100&fit=crop&crop=center"
      },
      {
        id: "4",
        title: "Minimalist Desk Lamp",
        sales: 34,
        revenue: 2720.00,
        inventory: 67,
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=100&h=100&fit=crop&crop=center"
      },
      {
        id: "5",
        title: "Eco-Friendly Water Bottle",
        sales: 123,
        revenue: 2460.00,
        inventory: 89,
        image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=100&h=100&fit=crop&crop=center"
      }
    ]
  };

  // Generate mock chart data
  const generateMockChartData = () => {
    const days = 7;
    const data = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // Generate realistic-looking data with some variation
      const baseRevenue = 1500;
      const baseOrders = 8;
      const variation = 0.3;
      
      data.push({
        date: date.toISOString().split('T')[0],
        revenue: baseRevenue * (1 + (Math.random() - 0.5) * variation),
        orders: Math.floor(baseOrders * (1 + (Math.random() - 0.5) * variation)),
      });
    }
    
    return data;
  };

  const chartData = generateMockChartData();
  const currentDate = new Date();
  const startDate = new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      {/* Header */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 2rem'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '1.5rem 0'
          }}>
            <div>
              <h1 style={{
                fontSize: '2rem',
                fontWeight: '800',
                color: 'white',
                margin: '0 0 0.5rem'
              }}>
                Shopify Analytics Pro - Demo
              </h1>
              <p style={{
                color: 'rgba(255, 255, 255, 0.8)',
                margin: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <Eye size={16} />
                Preview of your analytics dashboard with sample data
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: 'rgba(255, 255, 255, 0.8)',
                fontSize: '0.9rem'
              }}>
                <Calendar size={16} />
                <span>
                  {startDate.toLocaleDateString()} - {currentDate.toLocaleDateString()}
                </span>
              </div>
              <button
                onClick={onBack}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '8px',
                  padding: '0.5rem 1rem',
                  color: 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.9rem',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
                }}
              >
                <ArrowLeft size={16} />
                Back to Setup
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Metrics Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '1.5rem'
          }}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(20px)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'white'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem'
              }}>
                <h3 style={{
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  margin: 0,
                  opacity: 0.8
                }}>
                  Total Revenue
                </h3>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: 'rgba(74, 222, 128, 0.2)',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <DollarSign size={20} color="#4ade80" />
                </div>
              </div>
              <div style={{
                fontSize: '2rem',
                fontWeight: '800',
                marginBottom: '0.5rem'
              }}>
                ${mockAnalyticsData.sales.totalRevenue.toLocaleString()}
              </div>
              <p style={{
                fontSize: '0.8rem',
                opacity: 0.7,
                margin: 0
              }}>
                {mockAnalyticsData.sales.period}
              </p>
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(20px)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'white'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem'
              }}>
                <h3 style={{
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  margin: 0,
                  opacity: 0.8
                }}>
                  Total Orders
                </h3>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: 'rgba(96, 165, 250, 0.2)',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <ShoppingCart size={20} color="#60a5fa" />
                </div>
              </div>
              <div style={{
                fontSize: '2rem',
                fontWeight: '800',
                marginBottom: '0.5rem'
              }}>
                {mockAnalyticsData.sales.totalOrders.toLocaleString()}
              </div>
              <p style={{
                fontSize: '0.8rem',
                opacity: 0.7,
                margin: 0
              }}>
                All completed orders
              </p>
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(20px)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'white'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem'
              }}>
                <h3 style={{
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  margin: 0,
                  opacity: 0.8
                }}>
                  Average Order Value
                </h3>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: 'rgba(168, 85, 247, 0.2)',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <TrendingUp size={20} color="#a855f7" />
                </div>
              </div>
              <div style={{
                fontSize: '2rem',
                fontWeight: '800',
                marginBottom: '0.5rem'
              }}>
                ${mockAnalyticsData.sales.averageOrderValue.toFixed(2)}
              </div>
              <p style={{
                fontSize: '0.8rem',
                opacity: 0.7,
                margin: 0
              }}>
                Revenue per order
              </p>
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(20px)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'white'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1rem'
              }}>
                <h3 style={{
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  margin: 0,
                  opacity: 0.8
                }}>
                  Total Customers
                </h3>
                <div style={{
                  width: '40px',
                  height: '40px',
                  background: 'rgba(251, 191, 36, 0.2)',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <Users size={20} color="#fbbf24" />
                </div>
              </div>
              <div style={{
                fontSize: '2rem',
                fontWeight: '800',
                marginBottom: '0.5rem'
              }}>
                {mockAnalyticsData.customers.totalCustomers.toLocaleString()}
              </div>
              <p style={{
                fontSize: '0.8rem',
                opacity: 0.7,
                margin: 0
              }}>
                {mockAnalyticsData.customers.newCustomers} new customers
              </p>
            </div>
          </div>

          {/* Charts Section */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
            gap: '1.5rem'
          }}>
            <div style={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(20px)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'white'
            }}>
              <h3 style={{
                fontSize: '1.2rem',
                fontWeight: '700',
                margin: '0 0 1rem'
              }}>
                Sales Trend (Last 7 Days)
              </h3>
              <div style={{
                height: '200px',
                background: 'rgba(255, 255, 255, 0.05)',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.9rem',
                opacity: 0.7
              }}>
                📈 Interactive chart would display here with real data
              </div>
            </div>

            <div style={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(20px)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: 'white'
            }}>
              <h3 style={{
                fontSize: '1.2rem',
                fontWeight: '700',
                margin: '0 0 1rem'
              }}>
                Customer Insights
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>New Customers</span>
                  <span style={{
                    background: 'rgba(74, 222, 128, 0.2)',
                    color: '#4ade80',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    fontWeight: '600'
                  }}>
                    {mockAnalyticsData.customers.newCustomers}
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>Returning Customers</span>
                  <span style={{
                    background: 'rgba(96, 165, 250, 0.2)',
                    color: '#60a5fa',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    fontWeight: '600'
                  }}>
                    {mockAnalyticsData.customers.returningCustomers}
                  </span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>Avg. Lifetime Value</span>
                  <span style={{ fontSize: '0.9rem', fontWeight: '700' }}>
                    ${mockAnalyticsData.customers.averageLifetimeValue.toFixed(2)}
                  </span>
                </div>
                <div style={{ paddingTop: '1rem' }}>
                  <h4 style={{
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    margin: '0 0 0.75rem'
                  }}>
                    Top Locations
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {mockAnalyticsData.customers.topLocations.slice(0, 3).map((location, index) => (
                      <div key={index} style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: '0.8rem'
                      }}>
                        <span>{location.country}</span>
                        <span style={{ opacity: 0.7 }}>{location.count} orders</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Products Table */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(20px)',
            borderRadius: '16px',
            padding: '1.5rem',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: 'white'
          }}>
            <h3 style={{
              fontSize: '1.2rem',
              fontWeight: '700',
              margin: '0 0 1rem'
            }}>
              Product Performance
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse'
              }}>
                <thead>
                  <tr style={{
                    borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
                  }}>
                    <th style={{
                      textAlign: 'left',
                      padding: '0.75rem 0',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      opacity: 0.8
                    }}>
                      Product
                    </th>
                    <th style={{
                      textAlign: 'right',
                      padding: '0.75rem 0',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      opacity: 0.8
                    }}>
                      Sales
                    </th>
                    <th style={{
                      textAlign: 'right',
                      padding: '0.75rem 0',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      opacity: 0.8
                    }}>
                      Revenue
                    </th>
                    <th style={{
                      textAlign: 'right',
                      padding: '0.75rem 0',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      opacity: 0.8
                    }}>
                      Inventory
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {mockAnalyticsData.products.map((product, index) => (
                    <tr key={product.id} style={{
                      borderBottom: index < mockAnalyticsData.products.length - 1 ? '1px solid rgba(255, 255, 255, 0.05)' : 'none'
                    }}>
                      <td style={{
                        padding: '1rem 0',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem'
                      }}>
                        <div style={{
                          width: '40px',
                          height: '40px',
                          background: 'rgba(255, 255, 255, 0.1)',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <Package size={20} color="rgba(255, 255, 255, 0.6)" />
                        </div>
                        <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>
                          {product.title}
                        </span>
                      </td>
                      <td style={{
                        textAlign: 'right',
                        padding: '1rem 0',
                        fontSize: '0.9rem'
                      }}>
                        {product.sales}
                      </td>
                      <td style={{
                        textAlign: 'right',
                        padding: '1rem 0',
                        fontSize: '0.9rem',
                        fontWeight: '600'
                      }}>
                        ${product.revenue.toLocaleString()}
                      </td>
                      <td style={{
                        textAlign: 'right',
                        padding: '1rem 0',
                        fontSize: '0.9rem'
                      }}>
                        {product.inventory}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}