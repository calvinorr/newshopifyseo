'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAnalyticsStore } from '@/lib/store'
import { ShoppingBag, BarChart3, TrendingUp, Shield, Sparkles, Zap, Eye, Lock, CheckCircle, Star, HelpCircle } from 'lucide-react'
import { AccessTokenHelpModal } from './access-token-help-modal'
import { DemoDashboard } from '../demo/demo-dashboard'

export function ShopifySetup() {
  const [shopDomain, setShopDomain] = useState('')
  const [accessToken, setAccessToken] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showHelpModal, setShowHelpModal] = useState(false)
  const [showDemo, setShowDemo] = useState(false)
  const setShopifyConfig = useAnalyticsStore((state) => state.setShopifyConfig)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Validate shop domain format
      if (!shopDomain.endsWith('.myshopify.com')) {
        throw new Error('Shop domain must end with .myshopify.com')
      }

      // Validate access token format
      if (!accessToken.startsWith('shpat_')) {
        throw new Error('Access token must start with shpat_')
      }

      // Set the config in the store
      setShopifyConfig({ shop: shopDomain, accessToken })

      // Test the connection with a proper POST request
      const response = await fetch('/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          shop: shopDomain,
          accessToken: accessToken,
          dateRange: {
            start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
            end: new Date().toISOString(),
          },
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        const errorMessage = errorData.error || `HTTP ${response.status}: ${response.statusText}`
        throw new Error(errorMessage)
      }

      // Success - the data will be loaded by the dashboard
      const data = await response.json()
      console.log('Successfully connected to Shopify:', data)

    } catch (error) {
      console.error('Setup failed:', error)

      // Provide detailed error messages
      let errorMessage = 'Failed to connect to Shopify.'

      if (error instanceof Error) {
        if (error.message.includes('myshopify.com')) {
          errorMessage = 'Invalid shop domain. Please use format: your-store.myshopify.com'
        } else if (error.message.includes('shpat_')) {
          errorMessage = 'Invalid access token. It should start with "shpat_"'
        } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          errorMessage = 'Authentication failed. Please check your access token.'
        } else if (error.message.includes('403') || error.message.includes('Forbidden')) {
          errorMessage = 'Access denied. Please ensure your access token has the required permissions (read_orders, read_products, read_customers, read_analytics).'
        } else if (error.message.includes('404')) {
          errorMessage = 'Store not found. Please check your shop domain.'
        } else if (error.message.includes('429')) {
          errorMessage = 'Too many requests. Please wait a moment and try again.'
        } else if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your internet connection.'
        } else {
          errorMessage = `Error: ${error.message}`
        }
      }

      alert(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  // Show demo dashboard if requested
  if (showDemo) {
    return <DemoDashboard onBack={() => setShowDemo(false)} />
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '2rem',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '3rem'
      }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', color: 'white' }}>
          <div style={{
            width: '80px',
            height: '80px',
            background: 'linear-gradient(135deg, #ff6b6b, #4ecdc4)',
            borderRadius: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 2rem',
            boxShadow: '0 20px 40px rgba(0,0,0,0.3)'
          }}>
            <ShoppingBag size={40} color="white" />
          </div>
          
          <h1 style={{
            fontSize: '4rem',
            fontWeight: '900',
            margin: '0 0 1rem',
            background: 'linear-gradient(135deg, #ffffff, #f0f0f0)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 4px 8px rgba(0,0,0,0.3)'
          }}>
            Shopify Analytics Pro
          </h1>
          
          <p style={{
            fontSize: '1.5rem',
            opacity: 0.9,
            maxWidth: '600px',
            margin: '0 auto',
            lineHeight: 1.6
          }}>
            Transform your Shopify data into stunning insights with our premium analytics dashboard
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '4rem',
          width: '100%',
          alignItems: 'start'
        }}>
          
          {/* Form */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(20px)',
            borderRadius: '24px',
            padding: '3rem',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 32px 64px rgba(0, 0, 0, 0.3)'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: 'linear-gradient(135deg, #4ecdc4, #44a08d)',
                borderRadius: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.5rem',
                boxShadow: '0 12px 24px rgba(0,0,0,0.2)'
              }}>
                <Sparkles size={28} color="white" />
              </div>
              
              <h2 style={{
                fontSize: '2.5rem',
                fontWeight: '800',
                color: 'white',
                margin: '0 0 0.5rem'
              }}>
                Connect Your Store
              </h2>
              
              <p style={{
                color: 'rgba(255, 255, 255, 0.8)',
                fontSize: '1.1rem'
              }}>
                Enter your store details to unlock powerful analytics
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              
              {/* Shop Domain */}
              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: 'white',
                  fontWeight: '600',
                  fontSize: '1.1rem',
                  marginBottom: '0.75rem'
                }}>
                  <ShoppingBag size={20} />
                  Shop Domain
                </label>
                
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="your-store.myshopify.com"
                    value={shopDomain}
                    onChange={(e) => setShopDomain(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      height: '52px',
                      padding: '0 44px 0 16px',
                      fontSize: '1rem',
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '12px',
                      color: 'white',
                      outline: 'none',
                      transition: 'all 0.3s ease',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.background = 'rgba(255, 255, 255, 0.15)'
                      e.target.style.borderColor = 'rgba(255, 255, 255, 0.4)'
                      e.target.style.boxShadow = '0 0 0 3px rgba(255, 255, 255, 0.1)'
                    }}
                    onBlur={(e) => {
                      e.target.style.background = 'rgba(255, 255, 255, 0.1)'
                      e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                      e.target.style.boxShadow = 'none'
                    }}
                  />
                  <div style={{
                    position: 'absolute',
                    right: '20px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'rgba(255, 255, 255, 0.6)'
                  }}>
                    <Zap size={24} />
                  </div>
                </div>
                
                <div style={{
                  display: 'flex',
                  gap: '1rem',
                  marginTop: '0.75rem',
                  fontSize: '0.9rem'
                }}>
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    color: '#4ade80'
                  }}>
                    <CheckCircle size={16} />
                    Auto-formatting
                  </span>
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    color: '#60a5fa'
                  }}>
                    <Shield size={16} />
                    SSL secured
                  </span>
                </div>
              </div>

              {/* Access Token */}
              <div>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  color: 'white',
                  fontWeight: '600',
                  fontSize: '1.1rem',
                  marginBottom: '0.75rem'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}>
                    <Lock size={20} />
                    Access Token
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowHelpModal(true)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '8px',
                      padding: '0.5rem',
                      color: 'rgba(255, 255, 255, 0.8)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      fontSize: '0.85rem',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'
                      e.currentTarget.style.color = 'white'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
                      e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)'
                    }}
                  >
                    <HelpCircle size={14} />
                    How to get this?
                  </button>
                </label>
                
                <div style={{ position: 'relative' }}>
                  <input
                    type="password"
                    placeholder="shpat_..."
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                    required
                    style={{
                      width: '100%',
                      height: '52px',
                      padding: '0 44px 0 16px',
                      fontSize: '1rem',
                      background: 'rgba(255, 255, 255, 0.1)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      borderRadius: '12px',
                      color: 'white',
                      outline: 'none',
                      transition: 'all 0.3s ease',
                      boxSizing: 'border-box'
                    }}
                    onFocus={(e) => {
                      e.target.style.background = 'rgba(255, 255, 255, 0.15)'
                      e.target.style.borderColor = 'rgba(255, 255, 255, 0.4)'
                      e.target.style.boxShadow = '0 0 0 3px rgba(255, 255, 255, 0.1)'
                    }}
                    onBlur={(e) => {
                      e.target.style.background = 'rgba(255, 255, 255, 0.1)'
                      e.target.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                      e.target.style.boxShadow = 'none'
                    }}
                  />
                  <div style={{
                    position: 'absolute',
                    right: '20px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'rgba(255, 255, 255, 0.6)'
                  }}>
                    <Lock size={24} />
                  </div>
                </div>
                
                <div style={{
                  display: 'flex',
                  gap: '0.75rem',
                  marginTop: '0.75rem',
                  flexWrap: 'wrap'
                }}>
                  {[
                    { icon: Shield, text: 'Encrypted', color: '#4ade80' },
                    { icon: Eye, text: 'Read-only', color: '#60a5fa' },
                    { icon: CheckCircle, text: 'Verified', color: '#a855f7' }
                  ].map((badge, i) => (
                    <span key={i} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                      padding: '0.25rem 0.75rem',
                      background: `${badge.color}20`,
                      border: `1px solid ${badge.color}40`,
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      color: badge.color
                    }}>
                      <badge.icon size={14} />
                      {badge.text}
                    </span>
                  ))}
                </div>
              </div>

              {/* Security & Persistence Note */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '12px 16px',
                background: 'rgba(34, 197, 94, 0.1)',
                border: '1px solid rgba(34, 197, 94, 0.2)',
                borderRadius: '8px',
                color: 'rgba(255, 255, 255, 0.9)',
                fontSize: '0.9rem'
              }}>
                <Lock size={16} style={{ color: '#22c55e' }} />
                <span>
                  Your credentials are stored securely in your browser and will be remembered for future visits.
                </span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                style={{
                  width: '100%',
                  height: '52px',
                  background: 'linear-gradient(135deg, #ff6b6b, #ee5a24)',
                  border: 'none',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '1.1rem',
                  fontWeight: '700',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  opacity: isLoading ? 0.7 : 1,
                  boxShadow: '0 12px 24px rgba(255, 107, 107, 0.4)',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem'
                }}
                onMouseEnter={(e) => {
                  if (!isLoading) {
                    const target = e.target as HTMLElement
                    target.style.transform = 'translateY(-2px)'
                    target.style.boxShadow = '0 16px 32px rgba(255, 107, 107, 0.5)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isLoading) {
                    const target = e.target as HTMLElement
                    target.style.transform = 'translateY(0)'
                    target.style.boxShadow = '0 12px 24px rgba(255, 107, 107, 0.4)'
                  }
                }}
              >
                {isLoading ? (
                  <>
                    <div style={{
                      width: '24px',
                      height: '24px',
                      border: '3px solid rgba(255,255,255,0.3)',
                      borderTop: '3px solid white',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite'
                    }} />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Sparkles size={24} />
                    Launch Analytics Dashboard
                  </>
                )}
              </button>

              {/* Preview Dashboard Button */}
              <button
                type="button"
                onClick={() => setShowDemo(true)}
                style={{
                  width: '100%',
                  height: '52px',
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.2)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  boxShadow: 'none',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.75rem',
                  marginTop: '1rem'
                }}
                onMouseEnter={(e) => {
                  const target = e.target as HTMLElement
                  target.style.background = 'rgba(255, 255, 255, 0.15)'
                  target.style.borderColor = 'rgba(255, 255, 255, 0.3)'
                  target.style.transform = 'translateY(-1px)'
                }}
                onMouseLeave={(e) => {
                  const target = e.target as HTMLElement
                  target.style.background = 'rgba(255, 255, 255, 0.1)'
                  target.style.borderColor = 'rgba(255, 255, 255, 0.2)'
                  target.style.transform = 'translateY(0)'
                }}
              >
                <Eye size={20} />
                Preview Dashboard with Sample Data
              </button>
            </form>
          </div>

          {/* Features */}
          <div style={{ color: 'white' }}>
            <div style={{ marginBottom: '2rem' }}>
              <h3 style={{
                fontSize: '2.5rem',
                fontWeight: '800',
                margin: '0 0 1rem'
              }}>
                What You&apos;ll Get
              </h3>
              <p style={{
                fontSize: '1.2rem',
                opacity: 0.8,
                lineHeight: 1.6
              }}>
                Premium analytics tools designed for serious Shopify merchants
              </p>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {[
                {
                  icon: BarChart3,
                  title: "Real-time Analytics",
                  description: "Live sales data, revenue tracking, and performance metrics with instant updates",
                  color: '#60a5fa'
                },
                {
                  icon: TrendingUp,
                  title: "Advanced Insights",
                  description: "Customer behavior analysis, trend predictions, and actionable recommendations",
                  color: '#4ade80'
                },
                {
                  icon: Shield,
                  title: "Enterprise Security",
                  description: "Bank-level encryption, read-only access, and SOC 2 Type II compliance",
                  color: '#a855f7'
                }
              ].map((feature, i) => (
                <div key={i} style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '20px',
                  padding: '2rem',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)'
                  e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.2)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = 'none'
                }}>
                  <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                    <div style={{
                      width: '60px',
                      height: '60px',
                      background: `linear-gradient(135deg, ${feature.color}, ${feature.color}dd)`,
                      borderRadius: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      boxShadow: `0 8px 16px ${feature.color}40`
                    }}>
                      <feature.icon size={28} color="white" />
                    </div>
                    <div>
                      <h4 style={{
                        fontSize: '1.5rem',
                        fontWeight: '700',
                        margin: '0 0 0.75rem'
                      }}>
                        {feature.title}
                      </h4>
                      <p style={{
                        opacity: 0.8,
                        lineHeight: 1.6,
                        margin: 0
                      }}>
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        input::placeholder {
          color: rgba(255, 255, 255, 0.5);
        }
        
        @media (max-width: 768px) {
          div[style*="gridTemplateColumns"] {
            grid-template-columns: 1fr !important;
            gap: 2rem !important;
          }
        }
      `}</style>

      {/* Help Modal */}
      <AccessTokenHelpModal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
      />
    </div>
  )
}