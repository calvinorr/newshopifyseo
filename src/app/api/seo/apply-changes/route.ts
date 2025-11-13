import { NextRequest, NextResponse } from 'next/server';
import { updateProduct, updateProductsBatch, fetchProductForBackup } from '@/lib/shopify-write';
import { createBackup, recordChange } from '@/lib/change-management';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Maximum products that can be updated in one request
const MAX_BATCH_SIZE = 50;

interface ApplyChangesRequest {
  shop: string;
  accessToken: string;
  changes: Array<{
    productId: string;
    updates: {
      title?: string;
      metaDescription?: string;
      description?: string;
    };
  }>;
  changeType: 'meta_description' | 'title' | 'description' | 'bulk_update';
}

interface ApplyChangesResponse {
  success: boolean;
  results: {
    totalAttempted: number;
    successful: number;
    failed: number;
    productResults: Array<{
      productId: string;
      success: boolean;
      error?: string;
      updatedFields: string[];
    }>;
  };
  changeId?: string; // ID for rollback tracking
  error?: string;
}

/**
 * POST /api/seo/apply-changes
 * Apply approved SEO changes to products
 */
export async function POST(request: NextRequest) {
  try {
    const body: ApplyChangesRequest = await request.json();

    const { shop, accessToken, changes, changeType } = body;

    // Validation
    if (!shop || !accessToken) {
      return NextResponse.json(
        { success: false, error: 'Missing shop or accessToken' },
        { status: 400 }
      );
    }

    if (!changes || changes.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No changes provided' },
        { status: 400 }
      );
    }

    if (changes.length > MAX_BATCH_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many changes. Maximum ${MAX_BATCH_SIZE} products per request.`,
        },
        { status: 400 }
      );
    }

    // Step 1: Create backups for all products BEFORE making changes
    const backups = [];

    for (const change of changes) {
      const productData = await fetchProductForBackup(
        change.productId,
        shop,
        accessToken
      );

      if (!productData) {
        console.error(`Failed to fetch backup for product ${change.productId}`);
        continue;
      }

      const backup = createBackup(
        change.productId,
        {
          title: productData.title,
          body_html: productData.body_html,
          metaDescription: productData.metaDescription,
        },
        {
          title: change.updates.title,
          body_html: change.updates.description,
          metaDescription: change.updates.metaDescription,
        },
        Object.keys(change.updates)
      );

      backups.push(backup);
    }

    // Step 2: Apply changes with rate limiting
    const batchUpdates = changes.map((change: any) => ({
      productId: change.productId,
      title: change.updates.title,
      metaDescription: change.updates.metaDescription,
      description: change.updates.description,
    }));

    const results = await updateProductsBatch(
      batchUpdates,
      shop,
      accessToken,
      (current, total) => {
        // Progress callback - could be used for streaming updates in future
        console.log(`Progress: ${current}/${total} products updated`);
      }
    );

    // Step 3: Record change in history for rollback capability
    const changeStatus = results.failed === 0 ? 'completed' : results.successful === 0 ? 'failed' : 'partial';

    const changeId = recordChange(
      changeType,
      backups,
      changeStatus
    );

    // Step 4: Build response
    const response: ApplyChangesResponse = {
      success: results.successful > 0,
      results: {
        totalAttempted: results.totalAttempted,
        successful: results.successful,
        failed: results.failed,
        productResults: results.results,
      },
      changeId,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Apply changes error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to apply changes',
        results: {
          totalAttempted: 0,
          successful: 0,
          failed: 0,
          productResults: [],
        },
      },
      { status: 500 }
    );
  }
}
