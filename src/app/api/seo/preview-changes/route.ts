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

    const { shop, accessToken, changeType, productIds, limit = 250 } = body;

    if (!shop || !accessToken) {
      return NextResponse.json(
        { success: false, error: 'Missing shop or accessToken' },
        { status: 400 }
      );
    }

    // Fetch products from Shopify using GraphQL to get SEO metadata
    const graphqlEndpoint = `https://${shop}/admin/api/2024-10/graphql.json`;

    let productsQuery;
    if (productIds && productIds.length > 0) {
      // Fetch specific products by ID
      const ids = productIds.map(id => `gid://shopify/Product/${id}`).join('", "');
      productsQuery = `
        query getProducts {
          nodes(ids: ["${ids}"]) {
            ... on Product {
              id
              legacyResourceId
              title
              handle
              descriptionHtml
              tags
              seo {
                title
                description
              }
            }
          }
        }
      `;
    } else {
      // Fetch all products (limited)
      productsQuery = `
        query getProducts {
          products(first: ${Math.min(limit, 250)}) {
            edges {
              node {
                id
                legacyResourceId
                title
                handle
                descriptionHtml
                tags
                seo {
                  title
                  description
                }
                metafields(first: 10, namespace: "global") {
                  edges {
                    node {
                      key
                      value
                      namespace
                    }
                  }
                }
              }
            }
          }
        }
      `;
    }

    const graphqlResponse = await fetch(graphqlEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': accessToken,
      },
      body: JSON.stringify({ query: productsQuery }),
    });

    if (!graphqlResponse.ok) {
      throw new Error(`GraphQL API error (${graphqlResponse.status})`);
    }

    const graphqlData: any = await graphqlResponse.json();

    if (graphqlData.errors) {
      throw new Error(`GraphQL errors: ${JSON.stringify(graphqlData.errors)}`);
    }

    // Debug: Log the ENTIRE first product to see all available fields
    if (graphqlData.data.products?.edges?.[0]) {
      const firstProduct = graphqlData.data.products.edges[0].node;
      console.log('=== FULL PRODUCT DATA ===');
      console.log(JSON.stringify(firstProduct, null, 2));
      console.log('=== END PRODUCT DATA ===');
    }

    // Transform GraphQL response to expected format
    const productsData = productIds && productIds.length > 0
      ? graphqlData.data.nodes.map((node: any) => ({
          id: node.legacyResourceId,
          title: node.title,
          handle: node.handle,
          body_html: node.descriptionHtml,
          tags: node.tags.join(', '),
          seo_title: node.seo?.title || node.title,
          seo_description: node.seo?.description || '',
        }))
      : graphqlData.data.products.edges.map((edge: any) => {
          // Try to extract SEO from metafields if seo object is null
          let seoTitle = edge.node.seo?.title || '';
          let seoDescription = edge.node.seo?.description || '';

          // Check metafields for SEO data
          if (edge.node.metafields?.edges) {
            for (const metafieldEdge of edge.node.metafields.edges) {
              const metafield = metafieldEdge.node;
              if (metafield.namespace === 'global' && metafield.key === 'title_tag') {
                seoTitle = metafield.value;
              }
              if (metafield.namespace === 'global' && metafield.key === 'description_tag') {
                seoDescription = metafield.value;
              }
            }
          }

          return {
            id: edge.node.legacyResourceId,
            title: edge.node.title,
            handle: edge.node.handle,
            body_html: edge.node.descriptionHtml,
            tags: edge.node.tags.join(', '),
            seo_title: seoTitle || edge.node.title,
            seo_description: seoDescription,
          };
        });

    // Log first product for debugging
    if (productsData.length > 0) {
      console.log('Sample product SEO data:', {
        title: productsData[0].title,
        seo_title: productsData[0].seo_title,
        seo_description: productsData[0].seo_description,
        has_seo_description: !!productsData[0].seo_description,
      });
    }

    const previews: ChangePreview[] = [];

    // Generate previews based on change type
    for (const product of productsData) {
      // Meta Description Preview
      if (changeType === 'meta_description' || changeType === 'all') {
        // Use actual SEO description from GraphQL
        const existingMeta = product.seo_description || '';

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
