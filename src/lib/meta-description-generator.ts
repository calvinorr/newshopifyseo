/**
 * Meta Description Generator
 *
 * Generates SEO-optimized meta descriptions for products
 * Uses product data to create compelling, keyword-rich descriptions
 */

const MAX_LENGTH = 160; // Google's recommended meta description length
const MIN_LENGTH = 120; // Minimum for good SEO

export interface Product {
  id: string;
  title: string;
  body_html?: string;
  product_type?: string;
  vendor?: string;
  tags?: string; // Shopify returns tags as comma-separated string
  variants?: Array<{
    price: string;
    available: boolean;
  }>;
}

export interface GeneratedMetaDescription {
  productId: string;
  metaDescription: string;
  characterCount: number;
  keywords: string[];
  confidence: number; // 0-100
}

/**
 * Extract keywords from product title and tags
 */
function extractKeywords(product: Product): string[] {
  const keywords: string[] = [];

  // Extract from title
  const titleWords = product.title
    .toLowerCase()
    .split(/\s+/)
    .filter((word: any) => word.length > 3 && !['yarn', 'wool', 'cotton'].includes(word));

  keywords.push(...titleWords.slice(0, 3));

  // Extract from tags (Shopify tags are comma-separated string)
  if (product.tags && product.tags.length > 0) {
    const tagKeywords = product.tags
      .split(',')
      .map((tag: any) => tag.trim().toLowerCase())
      .filter((tag: any) => tag.length > 3)
      .slice(0, 2);

    keywords.push(...tagKeywords);
  }

  return [...new Set(keywords)]; // Remove duplicates
}

/**
 * Extract key selling points from product description
 */
function extractSellingPoints(bodyHtml?: string): string[] {
  if (!bodyHtml) return [];

  // Remove HTML tags
  const text = bodyHtml.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

  const sellingPoints: string[] = [];

  // Look for common yarn/craft selling points
  const patterns = [
    /(\d+g|\d+\s*grams?)/i,
    /(soft|cozy|warm|luxurious|premium|quality)/i,
    /(beginner|advanced|easy|simple)/i,
    /(ethically sourced|sustainable|eco-friendly|organic)/i,
    /(hand-dyed|handmade|artisan)/i,
  ];

  patterns.forEach((pattern: any) => {
    const match = text.match(pattern);
    if (match && match[0]) {
      sellingPoints.push(match[0].toLowerCase());
    }
  });

  return sellingPoints;
}

/**
 * Generate a meta description for a product
 */
export function generateMetaDescription(product: Product): GeneratedMetaDescription {
  const keywords = extractKeywords(product);
  const sellingPoints = extractSellingPoints(product.body_html);

  // Get price if available
  let priceText = '';
  if (product.variants && product.variants.length > 0) {
    const price = parseFloat(product.variants[0].price);
    if (!isNaN(price)) {
      priceText = price < 20 ? 'Affordable' : price < 50 ? 'Quality' : 'Premium';
    }
  }

  // Get product type
  const productType = product.product_type || 'yarn';

  // Build meta description components
  const components: string[] = [];

  // Start with key attribute
  if (priceText) {
    components.push(priceText);
  }

  // Add main product identifier
  components.push(product.title.split('-')[0].trim());

  // Add selling points
  if (sellingPoints.length > 0) {
    components.push(sellingPoints[0]);
  }

  // Add product type if not already in title
  if (!product.title.toLowerCase().includes(productType.toLowerCase())) {
    components.push(productType);
  }

  // Build the description
  let description = components.join(' - ') + '.';

  // Add a call-to-action or benefit statement
  const ctas = [
    'Perfect for knitting and crochet projects.',
    'Ideal for cozy blankets and winter accessories.',
    'Great for beginners and experienced crafters.',
    'Soft, durable, and easy to work with.',
  ];

  // Choose CTA based on keywords
  let cta = ctas[0];
  if (sellingPoints.some((sp: any) => sp.includes('beginner') || sp.includes('easy'))) {
    cta = ctas[2];
  } else if (sellingPoints.some((sp: any) => sp.includes('soft') || sp.includes('cozy'))) {
    cta = ctas[3];
  }

  description += ' ' + cta;

  // Ensure length is within bounds
  if (description.length > MAX_LENGTH) {
    // Trim to MAX_LENGTH while keeping complete sentences
    description = description.substring(0, MAX_LENGTH - 3).trim() + '...';
  }

  // Calculate confidence score
  let confidence = 60; // Base confidence

  if (sellingPoints.length > 0) confidence += 10;
  if (keywords.length >= 2) confidence += 10;
  if (product.body_html && product.body_html.length > 100) confidence += 10;
  if (description.length >= MIN_LENGTH && description.length <= MAX_LENGTH) confidence += 10;

  return {
    productId: product.id,
    metaDescription: description,
    characterCount: description.length,
    keywords,
    confidence: Math.min(confidence, 100),
  };
}

/**
 * Generate meta descriptions for multiple products
 */
export function generateBulkMetaDescriptions(products: Product[]): GeneratedMetaDescription[] {
  return products.map((product: any) => generateMetaDescription(product));
}

/**
 * Check if a product needs a meta description
 */
export function needsMetaDescription(
  product: Product,
  existingMetaDescription?: string
): boolean {
  // Needs if missing completely
  if (!existingMetaDescription) return true;

  // Needs if too short
  if (existingMetaDescription.length < MIN_LENGTH) return true;

  // Needs if too long
  if (existingMetaDescription.length > MAX_LENGTH) return true;

  // Needs if just the title (not optimized)
  if (existingMetaDescription.trim() === product.title.trim()) return true;

  return false;
}

/**
 * Score an existing meta description
 */
export function scoreMetaDescription(metaDescription: string, product: Product): {
  score: number;
  issues: string[];
  suggestions: string[];
} {
  const issues: string[] = [];
  const suggestions: string[] = [];
  let score = 100;

  // Check length
  if (metaDescription.length < MIN_LENGTH) {
    issues.push(`Too short (${metaDescription.length} chars, recommended ${MIN_LENGTH}-${MAX_LENGTH})`);
    suggestions.push('Add more detail about product benefits');
    score -= 30;
  } else if (metaDescription.length > MAX_LENGTH) {
    issues.push(`Too long (${metaDescription.length} chars, recommended ${MIN_LENGTH}-${MAX_LENGTH})`);
    suggestions.push('Trim to focus on key selling points');
    score -= 20;
  }

  // Check if it's just the title
  if (metaDescription.trim() === product.title.trim()) {
    issues.push('Meta description is identical to title');
    suggestions.push('Add unique selling points and benefits');
    score -= 40;
  }

  // Check for call-to-action
  const hasCallToAction = /perfect|ideal|great|best|shop|buy|discover/i.test(metaDescription);
  if (!hasCallToAction) {
    suggestions.push('Consider adding a call-to-action');
    score -= 10;
  }

  // Check for keywords
  const titleKeywords = product.title.toLowerCase().split(/\s+/);
  const descriptionLower = metaDescription.toLowerCase();
  const keywordsPresent = titleKeywords.filter((keyword: any) => descriptionLower.includes(keyword)).length;

  if (keywordsPresent < 2) {
    issues.push('Few keywords from title included');
    suggestions.push('Include more relevant keywords naturally');
    score -= 15;
  }

  return {
    score: Math.max(0, score),
    issues,
    suggestions,
  };
}
