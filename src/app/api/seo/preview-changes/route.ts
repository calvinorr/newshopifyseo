import { NextRequest, NextResponse } from 'next/server';
import { fetchShopifyData } from '@/lib/shopify';
import { generateMetaDescription, needsMetaDescription, scoreMetaDescription } from '@/lib/meta-description-generator';
import { generateOptimizedTitle, needsTitleOptimization, scoreTitle } from '@/lib/title-optimizer';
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
      const productPromises = productIds.map((id: any) =>
        fetchShopifyData(`products/${id}.json`, shop, accessToken)
      );

      const results = await Promise.allSettled(productPromises);
      productsData = results
        .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled')
        .map((result: any) => result.value.product);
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
      // Meta Description Preview
      if (changeType === 'meta_description' || changeType === 'all') {
        // For preview, we don't need metafields - just check if there's a meta description
        // Most products won't have metafield-based meta descriptions anyway
        const existingMeta = product.metafields_global_description_tag || '';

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

      // Title Preview
      if (changeType === 'title' || changeType === 'all') {
        if (needsTitleOptimization(product)) {
          const optimized = await generateOptimizedTitle(product);

          previews.push({
            productId: product.id.toString(),
            productTitle: product.title,
            changeType: 'title',
            current: {
              value: optimized.current,
              score: optimized.currentScore,
              issues: scoreTitle(optimized.current, product).issues,
            },
            proposed: {
              value: optimized.proposed,
              score: optimized.proposedScore,
              improvements: optimized.improvements,
            },
            impact: calculateImpact(optimized.currentScore, optimized.proposedScore),
            confidence: optimized.confidence,
            characterCount: {
              current: optimized.current.length,
              proposed: optimized.proposed.length,
              optimal: '30-60',
            },
          });
        }
      }
    }

    // Calculate summary statistics
    const highImpact = previews.filter((p: any) => p.impact === 'high').length;
    const mediumImpact = previews.filter((p: any) => p.impact === 'medium').length;
    const lowImpact = previews.filter((p: any) => p.impact === 'low').length;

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
