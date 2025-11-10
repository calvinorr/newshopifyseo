# Story 2: Channel Classification Logic

## User Story
As a developer, I want to create a robust channel classification system that can analyze Shopify order data and UTM parameters to accurately attribute traffic sources, so that I can identify which channels are driving conversions.

## Acceptance Criteria

### 1. UTM Parameter Parsing
- [ ] Parse UTM parameters from URLs (`utm_source`, `utm_medium`, `utm_campaign`)
- [ ] Handle malformed or missing UTM data gracefully
- [ ] Support both query string and fragment-based UTMs

### 2. Channel Classification Rules
- [ ] **Instagram**: Detect via UTM source (`instagram`, `ig`, `insta`) or referrer domains
- [ ] **Facebook**: Detect via UTM source (`facebook`, `fb`) or `facebook.com` referrer
- [ ] **TikTok**: Detect via `tiktok.com` referrer or UTM source
- [ ] **Google Paid**: Detect via Google UTM source + paid medium (`cpc`, `ppc`, `paid`)
- [ ] **Google Organic**: Detect via search engine referrer without paid medium
- [ ] **Email**: Detect via `utm_medium=email` or email-related UTM sources
- [ ] **Direct**: No referrer and `source_name=web`
- [ ] **Fallbacks**: Other social, other referral, or unknown

### 3. Data Processing
- [ ] Process Shopify order fields: `referring_site`, `landing_site`, `source_name`
- [ ] Extract and normalize domain names from referrer URLs
- [ ] Handle edge cases (missing data, invalid URLs, etc.)

## Implementation Details

### File: `src/lib/channel-attribution.ts` (New File)

```typescript
import { ChannelKey } from './shopify';

interface UTMParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

interface ShopifyOrderAttribution {
  referring_site?: string;
  landing_site?: string;
  source_name?: string;
}

/**
 * Parse UTM parameters from a URL
 */
export function parseUtmParams(url: string): UTMParams {
  // Implementation: Parse query string and fragment
}

/**
 * Extract domain from URL, handling edge cases
 */
export function extractDomain(url: string): string | null {
  // Implementation: Safe domain extraction
}

/**
 * Classify channel based on UTM parameters and referrer data
 */
export function classifyChannelFromUrl(
  url: string, 
  utmSourceHint?: string, 
  utmMediumHint?: string
): ChannelKey {
  // Implementation: Apply classification rules
}

/**
 * Main classification function for Shopify orders
 */
export function classifyOrderChannel(order: ShopifyOrderAttribution): ChannelKey {
  // Implementation: Process order data and return channel
}

/**
 * Normalize UTM source values for consistent classification
 */
export function normalizeUtmSource(source: string): string {
  // Implementation: Handle variations like 'ig' -> 'instagram'
}
```

### Classification Logic Details

1. **Priority Order**:
   - UTM parameters (most reliable)
   - Referrer domain analysis
   - Source name fallback
   - Default to unknown

2. **Domain Mapping**:
   ```typescript
   const DOMAIN_MAPPING = {
     'instagram.com': 'instagram',
     'l.instagram.com': 'instagram',
     'facebook.com': 'facebook',
     'm.facebook.com': 'facebook',
     'tiktok.com': 'tiktok',
     'google.com': 'google_organic',
     'google.co.uk': 'google_organic',
     'bing.com': 'google_organic', // Group as search
     // ... more mappings
   };
   ```

3. **UTM Source Normalization**:
   ```typescript
   const UTM_SOURCE_MAPPING = {
     'ig': 'instagram',
     'insta': 'instagram',
     'fb': 'facebook',
     'google_ads': 'google',
     'googleads': 'google',
     // ... more variations
   };
   ```

### Testing Requirements

1. **Unit Tests**:
   - Test UTM parameter parsing with various URL formats
   - Test domain extraction with malformed URLs
   - Test each classification rule with sample data
   - Test edge cases (null/undefined values)

2. **Integration Tests**:
   - Test with real Shopify order data structure
   - Verify classification accuracy with known scenarios

3. **Test Cases**:
   ```typescript
   // Instagram via UTM
   { referring_site: 'https://example.com?utm_source=instagram', expected: 'instagram' }
   
   // Instagram via referrer
   { referring_site: 'https://l.instagram.com/', expected: 'instagram' }
   
   // Google Paid
   { referring_site: 'https://example.com?utm_source=google&utm_medium=cpc', expected: 'google_paid' }
   
   // Direct traffic
   { referring_site: null, source_name: 'web', expected: 'direct' }
   ```

## Definition of Done

- [ ] All classification functions implemented and exported
- [ ] Unit tests written and passing
- [ ] Integration tests with sample Shopify data
- [ ] Edge cases handled gracefully
- [ ] Documentation for classification rules
- [ ] Code is committed and ready for API integration

## Dependencies
- **Story 1**: Data Model & Types (for `ChannelKey` type)

## Risk Assessment
- **Medium Risk**: Complex logic with many edge cases
- **Mitigation**: Comprehensive testing and fallback handling
- **Validation**: Test with real Shopify order data

## Estimated Effort
- **Size**: Medium (4-6 hours)
- **Complexity**: Medium-High