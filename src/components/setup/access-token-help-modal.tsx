'use client'

import { useState } from 'react'
import { X, HelpCircle, ExternalLink, Copy, CheckCircle, AlertTriangle } from 'lucide-react'

interface AccessTokenHelpModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AccessTokenHelpModal({ isOpen, onClose }: AccessTokenHelpModalProps) {
  const [copiedStep, setCopiedStep] = useState<number | null>(null)

  if (!isOpen) return null

  const copyToClipboard = (text: string, stepNumber: number) => {
    navigator.clipboard.writeText(text)
    setCopiedStep(stepNumber)
    setTimeout(() => setCopiedStep(null), 2000)
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(8px)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '24px',
        maxWidth: '800px',
        width: '100%',
        maxHeight: '90vh',
        overflow: 'hidden',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 32px 64px rgba(0, 0, 0, 0.4)'
      }}>
        {/* Header */}
        <div style={{
          padding: '2rem 2rem 1rem',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: 'linear-gradient(135deg, #4ecdc4, #44a08d)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <HelpCircle size={24} color="white" />
            </div>
            <div>
              <h2 style={{
                fontSize: '1.8rem',
                fontWeight: '700',
                color: 'white',
                margin: 0
              }}>
                How to Get Your Shopify Access Token
              </h2>
              <p style={{
                color: 'rgba(255, 255, 255, 0.8)',
                margin: '0.25rem 0 0',
                fontSize: '1rem'
              }}>
                Step-by-step guide to connect your store
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              borderRadius: '8px',
              width: '40px',
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
            }}
          >
            <X size={20} color="white" />
          </button>
        </div>

        {/* Content */}
        <div style={{
          padding: '2rem',
          overflowY: 'auto',
          maxHeight: 'calc(90vh - 120px)',
          color: 'white'
        }}>
          
          {/* What is it section */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '1.5rem',
            marginBottom: '2rem',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h3 style={{
              fontSize: '1.3rem',
              fontWeight: '600',
              margin: '0 0 1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <AlertTriangle size={20} color="#fbbf24" />
              What is a Shopify Access Token?
            </h3>
            <p style={{
              margin: 0,
              lineHeight: 1.6,
              opacity: 0.9
            }}>
              A secure credential that allows this dashboard to read your store data safely. 
              It's read-only, so it can never modify your store - only view analytics and sales information.
            </p>
          </div>

          {/* Steps */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Step 1 */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  background: '#4ade80',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1rem',
                  fontWeight: '700',
                  color: 'white'
                }}>
                  1
                </div>
                <h4 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '600' }}>
                  Go to Your Shopify Admin
                </h4>
              </div>
              <p style={{ margin: '0 0 1rem', opacity: 0.9 }}>
                Navigate to your store's admin panel:
              </p>
              <div style={{
                background: 'rgba(0, 0, 0, 0.2)',
                borderRadius: '8px',
                padding: '0.75rem',
                fontFamily: 'monospace',
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span>https://your-store.myshopify.com/admin</span>
                <button
                  onClick={() => copyToClipboard('https://your-store.myshopify.com/admin', 1)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: copiedStep === 1 ? '#4ade80' : 'rgba(255, 255, 255, 0.7)',
                    cursor: 'pointer',
                    padding: '0.25rem'
                  }}
                >
                  {copiedStep === 1 ? <CheckCircle size={16} /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            {/* Step 2 */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  background: '#60a5fa',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1rem',
                  fontWeight: '700',
                  color: 'white'
                }}>
                  2
                </div>
                <h4 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '600' }}>
                  Navigate to Apps and Sales Channels
                </h4>
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.5rem', opacity: 0.9 }}>
                <li>Click "Apps and sales channels" in the left sidebar</li>
                <li>Click "Develop apps" at the bottom</li>
                <li>If needed, click "Allow custom app development"</li>
              </ul>
            </div>

            {/* Step 3 */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  background: '#a855f7',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1rem',
                  fontWeight: '700',
                  color: 'white'
                }}>
                  3
                </div>
                <h4 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '600' }}>
                  Create a New App
                </h4>
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.5rem', opacity: 0.9 }}>
                <li>Click "Create an app"</li>
                <li>Name it "Analytics Dashboard" (or any name)</li>
                <li>Enter your email address</li>
                <li>Click "Create app"</li>
              </ul>
            </div>

            {/* Step 4 */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  background: '#f59e0b',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1rem',
                  fontWeight: '700',
                  color: 'white'
                }}>
                  4
                </div>
                <h4 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '600' }}>
                  Configure Permissions
                </h4>
              </div>
              <p style={{ margin: '0 0 1rem', opacity: 0.9 }}>
                In the "Configuration" tab, select these Admin API access scopes:
              </p>
              <ul style={{ margin: 0, paddingLeft: '1.5rem', opacity: 0.9 }}>
                <li><code style={{ background: 'rgba(0,0,0,0.3)', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>read_analytics</code> - For analytics data</li>
                <li><code style={{ background: 'rgba(0,0,0,0.3)', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>read_orders</code> - For order information</li>
                <li><code style={{ background: 'rgba(0,0,0,0.3)', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>read_products</code> - For product data</li>
                <li><code style={{ background: 'rgba(0,0,0,0.3)', padding: '0.2rem 0.4rem', borderRadius: '4px' }}>read_reports</code> - For sales reports</li>
              </ul>
            </div>

            {/* Step 5 */}
            <div style={{
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  background: '#ef4444',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1rem',
                  fontWeight: '700',
                  color: 'white'
                }}>
                  5
                </div>
                <h4 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '600' }}>
                  Generate Your Token
                </h4>
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.5rem', opacity: 0.9 }}>
                <li>Click "Save" to save your configuration</li>
                <li>Go to the "API credentials" tab</li>
                <li>Click "Install app"</li>
                <li>Copy the "Admin API access token" that appears</li>
              </ul>
              <div style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: '8px',
                padding: '1rem',
                marginTop: '1rem'
              }}>
                <p style={{
                  margin: 0,
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <AlertTriangle size={16} color="#ef4444" />
                  <strong>Important:</strong> Copy the token immediately - you won't see it again!
                </p>
              </div>
            </div>
          </div>

          {/* Token format */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '1.5rem',
            marginTop: '2rem',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h3 style={{
              fontSize: '1.3rem',
              fontWeight: '600',
              margin: '0 0 1rem'
            }}>
              Token Format
            </h3>
            <p style={{ margin: '0 0 1rem', opacity: 0.9 }}>
              Your access token will look like this:
            </p>
            <div style={{
              background: 'rgba(0, 0, 0, 0.2)',
              borderRadius: '8px',
              padding: '0.75rem',
              fontFamily: 'monospace',
              fontSize: '0.9rem'
            }}>
              shpat_[your_actual_token_here]
            </div>
          </div>

          {/* Footer */}
          <div style={{
            display: 'flex',
            gap: '1rem',
            marginTop: '2rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <button
              onClick={() => window.open('https://help.shopify.com/en/manual/apps/private-apps', '_blank')}
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
                padding: '0.75rem 1rem',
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
              <ExternalLink size={16} />
              Official Shopify Guide
            </button>
            <button
              onClick={onClose}
              style={{
                background: 'linear-gradient(135deg, #4ade80, #22c55e)',
                border: 'none',
                borderRadius: '8px',
                padding: '0.75rem 1.5rem',
                color: 'white',
                cursor: 'pointer',
                fontSize: '0.9rem',
                fontWeight: '600',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-1px)'
                e.currentTarget.style.boxShadow = '0 8px 16px rgba(74, 222, 128, 0.3)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              Got it!
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}