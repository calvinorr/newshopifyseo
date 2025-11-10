import { NextRequest, NextResponse } from 'next/server';
import { updateProduct } from '@/lib/shopify-write';
import {
  getChangeById,
  canRollbackChange,
  getRollbackPreview,
  markChangeAsRolledBack,
} from '@/lib/change-management';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface RollbackRequest {
  shop: string;
  accessToken: string;
  changeId: string;
  preview?: boolean; // If true, just return what would be rolled back
}

interface RollbackResponse {
  success: boolean;
  preview?: {
    productsToRestore: number;
    changes: Array<{
      productId: string;
      currentValues: Record<string, string | undefined>;
      restoredValues: Record<string, string | undefined>;
    }>;
  };
  results?: {
    totalAttempted: number;
    successful: number;
    failed: number;
    productResults: Array<{
      productId: string;
      success: boolean;
      error?: string;
    }>;
  };
  error?: string;
}

/**
 * POST /api/seo/rollback
 * Rollback a previous SEO change
 */
export async function POST(request: NextRequest) {
  try {
    const body: RollbackRequest = await request.json();

    const { shop, accessToken, changeId, preview = false } = body;

    // Validation
    if (!shop || !accessToken) {
      return NextResponse.json(
        { success: false, error: 'Missing shop or accessToken' },
        { status: 400 }
      );
    }

    if (!changeId) {
      return NextResponse.json(
        { success: false, error: 'Missing changeId' },
        { status: 400 }
      );
    }

    // Check if change exists and can be rolled back
    if (!canRollbackChange(changeId)) {
      return NextResponse.json(
        {
          success: false,
          error: 'Change cannot be rolled back (expired or not found)',
        },
        { status: 400 }
      );
    }

    // Get rollback preview
    const rollbackPreview = getRollbackPreview(changeId);

    if (!rollbackPreview) {
      return NextResponse.json(
        { success: false, error: 'Failed to generate rollback preview' },
        { status: 500 }
      );
    }

    // If preview mode, just return the preview
    if (preview) {
      const response: RollbackResponse = {
        success: true,
        preview: rollbackPreview,
      };

      return NextResponse.json(response);
    }

    // Execute rollback
    const change = getChangeById(changeId);

    if (!change) {
      return NextResponse.json(
        { success: false, error: 'Change not found' },
        { status: 404 }
      );
    }

    const results = {
      totalAttempted: 0,
      successful: 0,
      failed: 0,
      productResults: [] as Array<{
        productId: string;
        success: boolean;
        error?: string;
      }>,
    };

    // Restore each product to original values
    for (const backup of change.backups) {
      // Skip expired backups
      if (backup.expiresAt < new Date()) {
        continue;
      }

      results.totalAttempted++;

      try {
        const updateResult = await updateProduct(
          backup.productId,
          {
            title: backup.originalValues.title,
            metaDescription: backup.originalValues.metaDescription,
            description: backup.originalValues.body_html,
          },
          shop,
          accessToken
        );

        if (updateResult.success) {
          results.successful++;
          results.productResults.push({
            productId: backup.productId,
            success: true,
          });
        } else {
          results.failed++;
          results.productResults.push({
            productId: backup.productId,
            success: false,
            error: updateResult.error,
          });
        }
      } catch (error) {
        results.failed++;
        results.productResults.push({
          productId: backup.productId,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    // Mark change as rolled back
    if (results.successful > 0) {
      markChangeAsRolledBack(changeId);
    }

    const response: RollbackResponse = {
      success: results.successful > 0,
      results,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Rollback error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to rollback changes',
      },
      { status: 500 }
    );
  }
}
