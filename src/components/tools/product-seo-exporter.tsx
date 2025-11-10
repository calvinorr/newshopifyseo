'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  Download,
  Search,
  AlertTriangle,
  CheckCircle,
  Package,
  FileText,
  Image,
  Tag
} from 'lucide-react';
import { useAnalyticsStore } from '@/lib/store';

interface ProductSEOData {
  title: string;
  handle: string;
  description: string;
  vendor: string;
  productType: string;
  tags: string[];
  imageCount: number;
  variants: number;
  issues: string[];
  seoScore: number;
}

export function ProductSEOExporter() {
  const [exporting, setExporting] = useState(false);
  const [exportData, setExportData] = useState<ProductSEOData[] | null>(null);
  const [analyzed, setAnalyzed] = useState(false);
  const { shopifyConfig } = useAnalyticsStore();

  const analyzeProducts = async () => {
    if (!shopifyConfig?.shop || !shopifyConfig?.accessToken) {
      alert('Please connect your Shopify store first');
      return;
    }

    setExporting(true);
    try {
      const response = await fetch('/api/products/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shop: shopifyConfig.shop,
          accessToken: shopifyConfig.accessToken
        })
      });

      const data = await response.json();
      
      // Analyze products for SEO
      const analyzedProducts: ProductSEOData[] = data.products.map((product: any) => {
        const issues: string[] = [];
        let seoScore = 100;

        // Check title length (ideal: 30-60 characters)
        if (!product.title || product.title.length < 20) {
          issues.push('Title too short');
          seoScore -= 15;
        } else if (product.title.length > 70) {
          issues.push('Title too long');
          seoScore -= 10;
        }

        // Check description (ideal: 150+ words)
        const wordCount = product.body_html ? 
          product.body_html.replace(/<[^>]*>/g, '').split(/\s+/).length : 0;
        
        if (wordCount < 50) {
          issues.push('Description too short');
          seoScore -= 20;
        } else if (wordCount < 150) {
          issues.push('Description could be longer');
          seoScore -= 10;
        }

        // Check for images
        if (!product.images || product.images.length === 0) {
          issues.push('No product images');
          seoScore -= 25;
        } else if (product.images.length < 3) {
          issues.push('Add more images');
          seoScore -= 10;
        }

        // Check for tags
        if (!product.tags || product.tags.length === 0) {
          issues.push('No product tags');
          seoScore -= 10;
        }

        // Check vendor/brand
        if (!product.vendor) {
          issues.push('Missing brand/vendor');
          seoScore -= 5;
        }

        // Check product type
        if (!product.product_type) {
          issues.push('Missing product category');
          seoScore -= 5;
        }

        return {
          title: product.title || 'Untitled Product',
          handle: product.handle || '',
          description: product.body_html?.replace(/<[^>]*>/g, '') || '',
          vendor: product.vendor || '',
          productType: product.product_type || '',
          tags: product.tags ? product.tags.split(', ') : [],
          imageCount: product.images?.length || 0,
          variants: product.variants?.length || 0,
          issues,
          seoScore: Math.max(0, seoScore)
        };
      });

      setExportData(analyzedProducts);
      setAnalyzed(true);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export products. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const downloadCSV = () => {
    if (!exportData) return;

    const csvContent = [
      'Product Title,Handle,SEO Score,Word Count,Images,Tags,Issues',
      ...exportData.map(p => 
        `"${p.title}","${p.handle}",${p.seoScore},${p.description.split(/\s+/).length},${p.imageCount},${p.tags.length},"${p.issues.join('; ')}"`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `product-seo-analysis-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadJSON = () => {
    if (!exportData) return;

    const report = {
      exportDate: new Date().toISOString(),
      shop: shopifyConfig?.shop,
      summary: {
        totalProducts: exportData.length,
        averageSEOScore: Math.round(
          exportData.reduce((sum, p) => sum + p.seoScore, 0) / exportData.length
        ),
        productsWithIssues: exportData.filter(p => p.issues.length > 0).length,
        commonIssues: {} as Record<string, number>
      },
      products: exportData
    };

    // Count common issues
    exportData.forEach(product => {
      product.issues.forEach(issue => {
        report.summary.commonIssues[issue] = (report.summary.commonIssues[issue] || 0) + 1;
      });
    });

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `product-seo-analysis-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getSEOScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    if (score >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Product SEO Analyzer
        </CardTitle>
        <CardDescription>
          Export and analyze your product catalog for SEO opportunities
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!analyzed ? (
          <div className="space-y-4">
            <Alert>
              <Search className="h-4 w-4" />
              <AlertTitle>Ready to Analyze</AlertTitle>
              <AlertDescription>
                This tool will examine all your products and identify SEO improvement opportunities.
                The analysis includes title optimization, description length, images, tags, and more.
              </AlertDescription>
            </Alert>
            
            <Button 
              onClick={analyzeProducts} 
              disabled={exporting}
              className="w-full"
            >
              {exporting ? (
                <>Analyzing Products...</>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  Analyze All Products
                </>
              )}
            </Button>
          </div>
        ) : exportData && (
          <div className="space-y-4">
            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold">{exportData.length}</p>
                <p className="text-sm text-gray-600">Total Products</p>
              </div>
              <div className="text-center">
                <p className={`text-2xl font-bold ${getSEOScoreColor(
                  exportData.reduce((sum, p) => sum + p.seoScore, 0) / exportData.length
                )}`}>
                  {Math.round(exportData.reduce((sum, p) => sum + p.seoScore, 0) / exportData.length)}%
                </p>
                <p className="text-sm text-gray-600">Avg SEO Score</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-600">
                  {exportData.filter(p => p.issues.length > 0).length}
                </p>
                <p className="text-sm text-gray-600">Need Improvement</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {exportData.filter(p => p.seoScore >= 80).length}
                </p>
                <p className="text-sm text-gray-600">Well Optimized</p>
              </div>
            </div>

            {/* Top Issues */}
            <Alert className="border-orange-200 bg-orange-50">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Most Common SEO Issues</AlertTitle>
              <AlertDescription>
                <ul className="mt-2 space-y-1">
                  {Object.entries(
                    exportData.reduce((acc, p) => {
                      p.issues.forEach(issue => {
                        acc[issue] = (acc[issue] || 0) + 1;
                      });
                      return acc;
                    }, {} as Record<string, number>)
                  )
                    .sort(([,a], [,b]) => b - a)
                    .slice(0, 5)
                    .map(([issue, count]) => (
                      <li key={issue} className="flex items-center justify-between">
                        <span>{issue}</span>
                        <Badge variant="outline">{count} products</Badge>
                      </li>
                    ))}
                </ul>
              </AlertDescription>
            </Alert>

            {/* Sample of Products with Issues */}
            <div>
              <h4 className="font-medium mb-2">Products Needing Attention (Sample)</h4>
              <div className="space-y-2">
                {exportData
                  .filter(p => p.seoScore < 60)
                  .slice(0, 5)
                  .map((product, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{product.title}</p>
                        <div className="flex gap-2 mt-1">
                          {product.issues.slice(0, 3).map((issue, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {issue}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className={`text-xl font-bold ${getSEOScoreColor(product.seoScore)}`}>
                        {product.seoScore}%
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {/* Download Options */}
            <div className="flex gap-2">
              <Button onClick={downloadCSV} variant="outline" className="flex-1">
                <FileText className="h-4 w-4 mr-2" />
                Download CSV
              </Button>
              <Button onClick={downloadJSON} variant="outline" className="flex-1">
                <Download className="h-4 w-4 mr-2" />
                Download Full Report
              </Button>
            </div>

            <Button 
              onClick={() => {
                setAnalyzed(false);
                setExportData(null);
              }}
              variant="outline"
              className="w-full"
            >
              Analyze Again
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}