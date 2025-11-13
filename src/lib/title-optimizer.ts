/**
 * Title Optimizer
 *
 * Generates SEO-optimized product titles
 * Integrates with existing ProductSEOScorer
 */

import { ProductSEOScorer } from './product-seo-scorer';

const OPTIMAL_LENGTH_MIN = 30;
const OPTIMAL_LENGTH_MAX = 60;

export interface Product {
  id: string;
  title: string;
  product_type?: string;
  vendor?: string;
  tags?: string;
  body_html?: string;
}

export interface OptimizedTitle {
  productId: string;
  current: string;
  proposed: string;
  currentScore: number;
  proposedScore: number;
  improvements: string[];
  confidence: number;
}

/**
 * Check if a product title needs optimization
 */
export function needsTitleOptimization(product: Product): boolean {
  const title = product.title || '';

  // Needs optimization if:
  // 1. Too short (< 30 chars)
  if (title.length < OPTIMAL_LENGTH_MIN) return true;

  // 2. Too long (> 60 chars)
  if (title.length > OPTIMAL_LENGTH_MAX) return true;

  // 3. Missing key terms
  const hasYarnTerm = /yarn|wool|fiber|fibre|silk|cotton|alpaca|merino/i.test(title);
  if (!hasYarnTerm) return true;

  // 4. Missing color/descriptive terms
  const hasDescriptive = /hand.?dyed|artisan|handmade|quality|premium|luxury/i.test(title);
  if (!hasDescriptive) return true;

  // 5. Missing weight info
  const hasWeight = /lace|fingering|dk|sport|worsted|bulky|weight|\d+g/i.test(title);
  if (!hasWeight) return true;

  return false;
}

/**
 * Score an existing title
 */
export function scoreTitle(title: string, product: Product): {
  score: number;
  issues: string[];
} {
  const issues: string[] = [];
  let score = 100;

  // Length check
  if (title.length < OPTIMAL_LENGTH_MIN) {
    issues.push(`Too short (${title.length} chars, aim for ${OPTIMAL_LENGTH_MIN}-${OPTIMAL_LENGTH_MAX})`);
    score -= 25;
  } else if (title.length > OPTIMAL_LENGTH_MAX) {
    issues.push(`Too long (${title.length} chars, may be cut off in search results)`);
    score -= 15;
  }

  // Yarn terminology
  const hasYarnTerm = /yarn|wool|fiber|fibre|silk|cotton|alpaca|merino/i.test(title);
  if (!hasYarnTerm) {
    issues.push('Missing fiber/yarn type keywords');
    score -= 20;
  }

  // Descriptive terms
  const hasHandDyed = /hand.?dyed|artisan|handmade/i.test(title);
  if (!hasHandDyed) {
    issues.push('Consider adding "Hand-Dyed" or "Artisan" for uniqueness');
    score -= 15;
  }

  // Weight information
  const hasWeight = /lace|fingering|dk|sport|worsted|bulky|weight|\d+g|\d+\s*oz/i.test(title);
  if (!hasWeight) {
    issues.push('Missing yarn weight or quantity information');
    score -= 10;
  }

  // Color information
  const hasColor = /(blue|red|green|yellow|purple|pink|orange|grey|gray|white|black|natural)/i.test(title);
  if (!hasColor && title.split(' ').length < 4) {
    issues.push('Consider adding color name for better search visibility');
    score -= 10;
  }

  return {
    score: Math.max(0, score),
    issues,
  };
}

/**
 * Generate an optimized title for a product
 */
export async function generateOptimizedTitle(product: Product): Promise<OptimizedTitle> {
  const scorer = new ProductSEOScorer();
  const currentTitle = product.title || '';

  // Use existing scorer to get optimal title
  const analysis = await scorer.analyzeProductPage(product);
  const proposedTitle = analysis.title.optimal;

  // Score both titles
  const currentScoreResult = scoreTitle(currentTitle, product);
  const proposedScoreResult = scoreTitle(proposedTitle, product);

  // Calculate improvement messages
  const improvements: string[] = [];

  if (proposedScoreResult.score > currentScoreResult.score) {
    improvements.push(`SEO score: ${currentScoreResult.score} → ${proposedScoreResult.score} (+${proposedScoreResult.score - currentScoreResult.score})`);
  }

  if (proposedTitle.length >= OPTIMAL_LENGTH_MIN && proposedTitle.length <= OPTIMAL_LENGTH_MAX) {
    improvements.push(`Optimal length: ${proposedTitle.length} characters`);
  }

  if (/hand.?dyed/i.test(proposedTitle) && !/hand.?dyed/i.test(currentTitle)) {
    improvements.push('Added "Hand-Dyed" for differentiation');
  }

  if (proposedTitle.includes('|')) {
    improvements.push('Added structured format for better readability');
  }

  // Calculate confidence based on improvement
  let confidence = 60;
  const improvement = proposedScoreResult.score - currentScoreResult.score;
  if (improvement >= 30) confidence = 90;
  else if (improvement >= 20) confidence = 80;
  else if (improvement >= 10) confidence = 70;

  return {
    productId: product.id,
    current: currentTitle,
    proposed: proposedTitle,
    currentScore: currentScoreResult.score,
    proposedScore: proposedScoreResult.score,
    improvements,
    confidence,
  };
}

/**
 * Generate optimized titles for multiple products
 */
export async function generateBulkOptimizedTitles(products: Product[]): Promise<OptimizedTitle[]> {
  const productsNeedingOptimization = products.filter((product: any) => needsTitleOptimization(product));
  return Promise.all(productsNeedingOptimization.map((product: any) => generateOptimizedTitle(product)));
}
