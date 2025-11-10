import { NextRequest, NextResponse } from 'next/server';
import { fetchShopifyData } from '@/lib/shopify';
import { generateMetaDescription, needsMetaDescription, scoreMetaDescription } from '@/lib/meta-description-generator';
import { fetchProductForBackup } from '@/lib/shopify-write';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Types for preview request/response
interface PreviewRequest {
  shop: string;
  accessToken: string;
  changeType: 'meta_description' | 'title' | 'all';
  productIds?: string[]; // Optional: preview specific products
  limit?: number; // Optional: limit number of previews
}

interface ChangePreview {
  productId: string;
  productTitle: string;
  changeType: 'meta_description' | 'title';
  current: {
    value: string;
    score: number;
    issues: string[];
  };
  proposed: {
    value: string;
    score: number;
    improvements: string[];
  };
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  characterCount?: {
    current: number;
    proposed: number;
    optimal: string;
  };
}

interface PreviewResponse {
  success: boolean;
  previews: ChangePreview[];
  summary: {
    totalProducts: number;
    highImpact: number;
    mediumImpact: number;
    lowImpact: number;
    estimatedTimeMinutes: number;
  };
  error?: string;
}

/**
 * Calculate impact level based on score improvement
 */
function calculateImpact(currentScore: number, proposedScore: number): 'high' | 'medium' | 'low' {
  const improvement = proposedScore - currentScore;

  if (improvement >= 30) return 'high';
  if (improvement >= 15) return 'medium';
  return 'low';
}

/**
 * POST /api/seo/preview-changes
 * Generate previews for SEO changes before applying them
 */
export async function POST(request: NextRequest) {
  try {
    const body: PreviewRequest = await request.json();

    const { shop, accessToken, changeType, productIds, limit = 50 } = body;

    if (!shop || !accessToken) {
      return NextResponse.json(
        { success: false, error: 'Missing shop or accessToken' },
        { status: 400 }
      );
    }

    // Fetch products from Shopify
    let productsData;

    if (productIds && productIds.length > 0) {
      // Fetch specific products
      const productPromises = productIds.map(id =>
        fetchShopifyData(`products/${id}.json`, shop, accessToken)
      );

      const results = await Promise.allSettled(productPromises);
      productsData = results
        .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled')
        .map(result => result.value.product);
    } else {
      // Fetch all products (limited)
      const response = await fetchShopifyData(
        `products.json?limit=${Math.min(limit, 250)}`,
        shop,
        accessToken
      );
      productsData = response.products;
    }

    const previews: ChangePreview[] = [];

    // Generate previews based on change type
    for (const product of productsData) {
      // Fetch full product data including metafields for backup
      const fullProduct = await fetchProductForBackup(product.id.toString(), shop, accessToken);

      if (!fullProduct) continue;

      // Meta Description Preview
      if (changeType === 'meta_description' || changeType === 'all') {
        const existingMeta = fullProduct.metaDescription || '';

        if (needsMetaDescription(product, existingMeta)) {
          const generated = generateMetaDescription(product);
          const currentScore = existingMeta
            ? scoreMetaDescription(existingMeta, product)
            : { score: 0, issues: ['Missing meta description'], suggestions: [] };

          const proposedScore = scoreMetaDescription(generated.metaDescription, product);

          previews.push({
            productId: product.id.toString(),
            productTitle: product.title,
            changeType: 'meta_description',
            current: {
              value: existingMeta || '[Missing]',
              score: currentScore.score,
              issues: currentScore.issues,
            },
            proposed: {
              value: generated.metaDescription,
              score: proposedScore.score,
              improvements: [
                `SEO score: ${currentScore.score} → ${proposedScore.score}`,
                `Length optimized: ${generated.characterCount} characters`,
                `Keywords included: ${generated.keywords.join(', ')}`,
              ],
            },
            impact: calculateImpact(currentScore.score, proposedScore.score),
            confidence: generated.confidence,
            characterCount: {
              current: existingMeta.length,
              proposed: generated.characterCount,
              optimal: '120-160',
            },
          });
        }
      }

      // Title Preview (placeholder for now - will integrate with existing Product SEO Scorer)
      if (changeType === 'title' || changeType === 'all') {
        // TODO: Integrate with existing yarn-seo-optimizer.ts
        // For now, skip title previews
      }
    }

    // Calculate summary statistics
    const highImpact = previews.filter(p => p.impact === 'high').length;
    const mediumImpact = previews.filter(p => p.impact === 'medium').length;
    const lowImpact = previews.filter(p => p.impact === 'low').length;

    // Estimate time: ~30 seconds per product (review + apply)
    const estimatedTimeMinutes = Math.ceil((previews.length * 0.5) / 60) || 1;

    const response: PreviewResponse = {
      success: true,
      previews,
      summary: {
        totalProducts: previews.length,
        highImpact,
        mediumImpact,
        lowImpact,
        estimatedTimeMinutes,
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Preview changes error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate previews',
        previews: [],
        summary: {
          totalProducts: 0,
          highImpact: 0,
          mediumImpact: 0,
          lowImpact: 0,
          estimatedTimeMinutes: 0,
        },
      },
      { status: 500 }
    );
  }
}
