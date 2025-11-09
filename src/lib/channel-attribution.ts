import { ChannelKey } from './shopify';

// Types for UTM parameters and Shopify order data
export interface UTMParams {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}

export interface ShopifyOrderAttribution {
  referring_site?: string | null;
  landing_site?: string | null;
  source_name?: string | null;
}

/**
 * Parse UTM parameters from a URL
 * Handles both query string and fragment-based UTM parameters
 */
export function parseUtmParams(url: string): UTMParams {
  if (!url || typeof url !== 'string') {
    return {};
  }

  const params: UTMParams = {};

  try {
    // Try parsing as a full URL first
    const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`);
    
    // Check query parameters
    params.utm_source = urlObj.searchParams.get('utm_source') || undefined;
    params.utm_medium = urlObj.searchParams.get('utm_medium') || undefined;
    params.utm_campaign = urlObj.searchParams.get('utm_campaign') || undefined;

    // If no UTM params in query, check fragment
    if (!params.utm_source && !params.utm_medium && !params.utm_campaign && urlObj.hash) {
      const fragmentParams = new URLSearchParams(urlObj.hash.slice(1));
      params.utm_source = fragmentParams.get('utm_source') || undefined;
      params.utm_medium = fragmentParams.get('utm_medium') || undefined;
      params.utm_campaign = fragmentParams.get('utm_campaign') || undefined;
    }
  } catch {
    // If URL parsing fails, try manual regex extraction as fallback
    const sourceMatch = url.match(/[?&#]utm_source=([^&]+)/);
    const mediumMatch = url.match(/[?&#]utm_medium=([^&]+)/);
    const campaignMatch = url.match(/[?&#]utm_campaign=([^&]+)/);

    if (sourceMatch) params.utm_source = decodeURIComponent(sourceMatch[1]);
    if (mediumMatch) params.utm_medium = decodeURIComponent(mediumMatch[1]);
    if (campaignMatch) params.utm_campaign = decodeURIComponent(campaignMatch[1]);
  }

  return params;
}

/**
 * Extract domain from URL, handling edge cases
 * Returns null if URL is invalid or domain cannot be extracted
 */
export function extractDomain(url: string): string | null {
  if (!url || typeof url !== 'string') {
    return null;
  }

  try {
    // Add protocol if missing
    const urlWithProtocol = url.startsWith('http') ? url : `https://${url}`;
    const urlObj = new URL(urlWithProtocol);
    return urlObj.hostname.toLowerCase();
  } catch {
    // Fallback regex for simple domain extraction
    const domainMatch = url.match(/(?:https?:\/\/)?(?:www\.)?([^\/\?#]+)/);
    return domainMatch ? domainMatch[1].toLowerCase() : null;
  }
}

/**
 * Normalize UTM source values for consistent classification
 * Maps common variations to standardized values
 */
export function normalizeUtmSource(source: string): string {
  if (!source || typeof source !== 'string') {
    return '';
  }

  const normalized = source.toLowerCase().trim();

  // UTM source mapping for common variations
  const sourceMapping: Record<string, string> = {
    // Instagram variations
    'ig': 'instagram',
    'insta': 'instagram',
    'instagram_stories': 'instagram',
    'instagram_ads': 'instagram',
    'instagram_story': 'instagram',

    // Facebook variations  
    'fb': 'facebook',
    'facebook_ads': 'facebook',
    'facebook_ad': 'facebook',
    'meta': 'facebook',

    // Google variations
    'google_ads': 'google',
    'googleads': 'google',
    'google_ad': 'google',
    'adwords': 'google',
    'google_adwords': 'google',

    // Email variations
    'newsletter': 'email',
    'email_campaign': 'email',
    'mailchimp': 'email',
    'klaviyo': 'email',

    // TikTok variations
    'tiktok_ads': 'tiktok',
    'tiktok_ad': 'tiktok',
  };

  return sourceMapping[normalized] || normalized;
}

/**
 * Classify channel based on UTM parameters and referrer data
 * Uses UTM source/medium as primary indicators, falls back to domain analysis
 */
export function classifyChannelFromUrl(
  url: string, 
  utmSourceHint?: string, 
  utmMediumHint?: string
): ChannelKey {
  // First, try UTM-based classification
  if (utmSourceHint || utmMediumHint) {
    const normalizedSource = utmSourceHint ? normalizeUtmSource(utmSourceHint) : '';
    const normalizedMedium = utmMediumHint ? utmMediumHint.toLowerCase().trim() : '';

    // Instagram detection
    if (normalizedSource === 'instagram') {
      return 'instagram';
    }

    // Facebook detection
    if (normalizedSource === 'facebook') {
      return 'facebook';
    }

    // TikTok detection
    if (normalizedSource === 'tiktok') {
      return 'tiktok';
    }

    // Google Paid detection (source=google + paid medium)
    if (normalizedSource === 'google' && ['cpc', 'ppc', 'paid', 'adwords'].includes(normalizedMedium)) {
      return 'google_paid';
    }

    // Email detection
    if (normalizedSource === 'email' || normalizedMedium === 'email') {
      return 'email';
    }

    // If we have UTM data but didn't match specific channels, classify as other
    if (normalizedSource) {
      // Check if it's a social platform we don't specifically track
      const socialSources = ['twitter', 'x.com', 'linkedin', 'pinterest', 'snapchat', 'youtube'];
      if (socialSources.includes(normalizedSource) || normalizedMedium === 'social') {
        return 'other_social';
      }
    }
  }

  // If no UTM data or unmatched, try domain-based classification
  const domain = extractDomain(url);
  if (domain) {
    // Domain to channel mapping
    const domainMapping: Record<string, ChannelKey> = {
      // Instagram domains
      'instagram.com': 'instagram',
      'l.instagram.com': 'instagram',
      'm.instagram.com': 'instagram',

      // Facebook domains
      'facebook.com': 'facebook',
      'm.facebook.com': 'facebook',
      'fb.com': 'facebook',
      'l.facebook.com': 'facebook',

      // TikTok domains
      'tiktok.com': 'tiktok',
      'm.tiktok.com': 'tiktok',

      // Search engines (organic)
      'google.com': 'google_organic',
      'google.co.uk': 'google_organic',
      'google.ca': 'google_organic',
      'google.com.au': 'google_organic',
      'bing.com': 'google_organic',
      'yahoo.com': 'google_organic',
      'duckduckgo.com': 'google_organic',
      'yandex.com': 'google_organic',

      // Other social platforms
      'twitter.com': 'other_social',
      'x.com': 'other_social',
      't.co': 'other_social',
      'linkedin.com': 'other_social',
      'pinterest.com': 'other_social',
      'reddit.com': 'other_social',
      'youtube.com': 'other_social',
      'snapchat.com': 'other_social',
    };

    const channel = domainMapping[domain];
    if (channel) {
      return channel;
    }

    // If domain exists but not mapped, classify as referral
    return 'other_referral';
  }

  return 'unknown';
}

/**
 * Main classification function for Shopify orders
 * Processes order attribution data and returns the determined channel
 */
export function classifyOrderChannel(order: ShopifyOrderAttribution): ChannelKey {
  const referringSite = order.referring_site;
  const landingSite = order.landing_site;
  const sourceName = order.source_name;

  // Parse UTM parameters from referring site (most reliable)
  let utmParams: UTMParams = {};
  if (referringSite) {
    utmParams = parseUtmParams(referringSite);
  }

  // If no UTMs in referring site, try landing site
  if (!utmParams.utm_source && landingSite) {
    const landingUtms = parseUtmParams(landingSite);
    if (landingUtms.utm_source) {
      utmParams = landingUtms;
    }
  }

  // Classify using UTM parameters and referring site
  if (referringSite || utmParams.utm_source) {
    const channel = classifyChannelFromUrl(
      referringSite || '', 
      utmParams.utm_source, 
      utmParams.utm_medium
    );
    
    // If we got a specific classification, return it
    if (channel !== 'unknown') {
      return channel;
    }
  }

  // Fallback: Check if this is direct traffic
  if ((!referringSite || referringSite === '') && sourceName === 'web') {
    return 'direct';
  }

  // If we still don't know, classify as unknown
  return 'unknown';
}

/**
 * Get a human-readable channel name for display
 */
export function getChannelDisplayName(channel: ChannelKey): string {
  const displayNames: Record<ChannelKey, string> = {
    'instagram': 'Instagram',
    'facebook': 'Facebook',
    'tiktok': 'TikTok', 
    'google_paid': 'Google Ads',
    'google_organic': 'Google Organic',
    'email': 'Email',
    'direct': 'Direct',
    'other_social': 'Other Social',
    'other_referral': 'Referral',
    'unknown': 'Unknown',
  };

  return displayNames[channel] || channel;
}

/**
 * Utility function to validate and classify a test URL
 * Useful for debugging and testing classification logic
 */
export function testChannelClassification(testUrl: string, expectedChannel?: ChannelKey): {
  url: string;
  utmParams: UTMParams;
  domain: string | null;
  channel: ChannelKey;
  displayName: string;
  matches: boolean;
} {
  const utmParams = parseUtmParams(testUrl);
  const domain = extractDomain(testUrl);
  const channel = classifyChannelFromUrl(testUrl, utmParams.utm_source, utmParams.utm_medium);
  const displayName = getChannelDisplayName(channel);
  
  return {
    url: testUrl,
    utmParams,
    domain,
    channel,
    displayName,
    matches: expectedChannel ? channel === expectedChannel : true,
  };
}