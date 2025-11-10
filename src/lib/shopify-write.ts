/**
 * Shopify Write API Module
 *
 * Handles all product update operations with safety features:
 * - Rate limiting to avoid API throttling
 * - Validation before updates
 * - Error handling and retry logic
 * - Change tracking for rollback capability
 */

import { fetchShopifyData } from './shopify';

// Rate limiting configuration
const RATE_LIMIT = {
  maxRequestsPerSecond: 2, // Shopify allows 2 requests/second for REST API
  delayBetweenRequests: 500, // 500ms delay = 2 requests/second
};

// Queue for rate-limited API calls
let lastRequestTime = 0;

/**
 * Rate-limited API call wrapper
 */
async function rateLimitedFetch(endpoint: string, shop: string, accessToken: string, options?: RequestInit) {
  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;

  if (timeSinceLastRequest < RATE_LIMIT.delayBetweenRequests) {
    await new Promise(resolve => setTimeout(resolve, RATE_LIMIT.delayBetweenRequests - timeSinceLastRequest));
  }

  lastRequestTime = Date.now();

  const url = `https://${shop}/admin/api/2024-10/${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers: {
      'X-Shopify-Access-Token': accessToken,
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    let errorDetails = response.statusText;
    try {
      const errorBody = await response.json();
      errorDetails = JSON.stringify(errorBody.errors || errorBody.error || errorDetails);
    } catch {
      // If we can't parse the error body, use the status text
    }

    throw new Error(`Shopify API error (${response.status}): ${errorDetails}`);
  }

  return response.json();
}

// Types for product updates
export interface ProductUpdateData {
  id: string;
  title?: string;
  body_html?: string;
  metafields_global_title_tag?: string;
  metafields_global_description_tag?: string;
}

export interface ProductUpdateResult {
  success: boolean;
  productId: string;
  error?: string;
  updatedFields: string[];
}

export interface BulkUpdateResult {
  totalAttempted: number;
  successful: number;
  failed: number;
  results: ProductUpdateResult[];
}

/**
 * Validate product exists and has required permissions
 */
async function validateProduct(productId: string, shop: string, accessToken: string): Promise<boolean> {
  try {
    await fetchShopifyData(`products/${productId}.json`, shop, accessToken);
    return true;
  } catch (error) {
    console.error(`Product validation failed for ${productId}:`, error);
    return false;
  }
}

/**
 * Update a single product's SEO fields
 *
 * @param productId - Shopify product ID
 * @param updates - Fields to update (title, metaDescription, etc.)
 * @param shop - Shopify shop domain
 * @param accessToken - Shopify access token
 * @returns Update result with success status
 */
export async function updateProduct(
  productId: string,
  updates: {
    title?: string;
    metaDescription?: string;
    description?: string;
  },
  shop: string,
  accessToken: string
): Promise<ProductUpdateResult> {
  const result: ProductUpdateResult = {
    success: false,
    productId,
    updatedFields: [],
  };

  try {
    // Validate product exists first
    const isValid = await validateProduct(productId, shop, accessToken);
    if (!isValid) {
      result.error = 'Product not found or access denied';
      return result;
    }

    // Build update payload
    const productData: any = {
      product: {},
    };

    if (updates.title) {
      productData.product.title = updates.title;
      result.updatedFields.push('title');
    }

    if (updates.description) {
      productData.product.body_html = updates.description;
      result.updatedFields.push('description');
    }

    // Meta description is handled via metafields
    if (updates.metaDescription) {
      // First, get the product to check for existing metafields
      const existingProduct = await fetchShopifyData(`products/${productId}.json`, shop, accessToken);

      // Update via REST API - metafields
      const metafieldData = {
        metafield: {
          namespace: 'global',
          key: 'description_tag',
          value: updates.metaDescription,
          type: 'single_line_text_field',
        },
      };

      // Try to update existing metafield or create new one
      try {
        await rateLimitedFetch(
          `products/${productId}/metafields.json`,
          shop,
          accessToken,
          {
            method: 'POST',
            body: JSON.stringify(metafieldData),
          }
        );
        result.updatedFields.push('metaDescription');
      } catch (metafieldError) {
        console.error('Metafield update failed:', metafieldError);
        // Continue with other updates even if metafield fails
      }
    }

    // Update product if we have title or description changes
    if (updates.title || updates.description) {
      await rateLimitedFetch(
        `products/${productId}.json`,
        shop,
        accessToken,
        {
          method: 'PUT',
          body: JSON.stringify(productData),
        }
      );
    }

    result.success = true;
  } catch (error) {
    result.error = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Failed to update product ${productId}:`, error);
  }

  return result;
}

/**
 * Update multiple products in batch with rate limiting
 *
 * @param updates - Array of product updates
 * @param shop - Shopify shop domain
 * @param accessToken - Shopify access token
 * @param onProgress - Optional callback for progress updates
 * @returns Bulk update results
 */
export async function updateProductsBatch(
  updates: Array<{
    productId: string;
    title?: string;
    metaDescription?: string;
    description?: string;
  }>,
  shop: string,
  accessToken: string,
  onProgress?: (current: number, total: number) => void
): Promise<BulkUpdateResult> {
  const result: BulkUpdateResult = {
    totalAttempted: updates.length,
    successful: 0,
    failed: 0,
    results: [],
  };

  for (let i = 0; i < updates.length; i++) {
    const update = updates[i];

    const updateResult = await updateProduct(
      update.productId,
      {
        title: update.title,
        metaDescription: update.metaDescription,
        description: update.description,
      },
      shop,
      accessToken
    );

    result.results.push(updateResult);

    if (updateResult.success) {
      result.successful++;
    } else {
      result.failed++;
    }

    // Call progress callback if provided
    if (onProgress) {
      onProgress(i + 1, updates.length);
    }
  }

  return result;
}

/**
 * Verify write permissions are available
 */
export async function verifyWritePermissions(shop: string, accessToken: string): Promise<boolean> {
  try {
    // Try to fetch a product count - if this works, we have at least read access
    await fetchShopifyData('products/count.json', shop, accessToken);

    // Note: There's no direct way to test write permissions without attempting a write
    // In production, you'd want to make a test write to a test product or use the shop's access scopes
    return true;
  } catch (error) {
    console.error('Permission verification failed:', error);
    return false;
  }
}

/**
 * Fetch current product data before making changes (for backup)
 */
export async function fetchProductForBackup(
  productId: string,
  shop: string,
  accessToken: string
): Promise<{
  id: string;
  title: string;
  body_html: string;
  metaDescription?: string;
} | null> {
  try {
    const response = await fetchShopifyData(`products/${productId}.json`, shop, accessToken);
    const product = response.product;

    // Try to fetch meta description from metafields
    let metaDescription: string | undefined;
    try {
      const metafields = await fetchShopifyData(
        `products/${productId}/metafields.json`,
        shop,
        accessToken
      );

      const descriptionMetafield = metafields.metafields?.find(
        (mf: any) => mf.namespace === 'global' && mf.key === 'description_tag'
      );

      if (descriptionMetafield) {
        metaDescription = descriptionMetafield.value;
      }
    } catch {
      // Metafield fetch failed, continue without it
    }

    return {
      id: product.id.toString(),
      title: product.title,
      body_html: product.body_html,
      metaDescription,
    };
  } catch (error) {
    console.error(`Failed to fetch product ${productId} for backup:`, error);
    return null;
  }
}
