import { ChannelKey } from './shopify';

// Parse UTM parameters from a URL string safely
export function parseUtmParams(url?: string): {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
} {
  if (!url) return {};
  try {
    // Support both full URLs and path/query fragments
    const hasProtocol = url.startsWith('http://') || url.startsWith('https://');
    const normalized = hasProtocol ? url : `https://dummy${url.startsWith('/') ? '' : '/'}${url}`;
    const u = new URL(normalized);
    const params = u.searchParams;

    const utm_source = params.get('utm_source') || undefined;
    const utm_medium = params.get('utm_medium') || undefined;
    const utm_campaign = params.get('utm_campaign') || undefined;

    return {
      utm_source: utm_source?.trim(),
      utm_medium: utm_medium?.trim(),
      utm_campaign: utm_campaign?.trim(),
    };
  } catch {
    return {};
  }
}

function normalize(str?: string | null): string | undefined {
  if (!str) return undefined;
  const v = String(str).trim().toLowerCase();
  return v || undefined;
}

function extractHost(url?: string): string | undefined {
  if (!url) return;
  try {
    const hasProtocol = url.startsWith('http://') || url.startsWith('https://');
    const normalized = hasProtocol ? url : `https://${url.replace(/^\/*/, '')}`;
    const u = new URL(normalized);
    return u.hostname.toLowerCase();
  } catch {
    return;
  }
}

function isSearchEngine(host?: string): boolean {
  if (!host) return false;
  return [
    'www.google.com',
    'google.com',
    'www.bing.com',
    'bing.com',
    'search.yahoo.com',
    'duckduckgo.com',
    'www.duckduckgo.com',
  ].some((d) => host === d || host.endsWith(`.${d}`));
}

function mapUtmSourceToChannel(utmSource?: string, utmMedium?: string): ChannelKey | undefined {
  const source = normalize(utmSource);
  const medium = normalize(utmMedium);

  if (!source) return;

  if (['instagram', 'ig', 'insta', 'instagram_stories', 'instagram_ads'].includes(source)) {
    return 'instagram';
  }
  if (['facebook', 'fb', 'meta'].includes(source)) {
    return 'facebook';
  }
  if (['tiktok'].includes(source)) {
    return 'tiktok';
  }
  if (source.includes('email') || source.includes('newsletter')) {
    return 'email';
  }
  if (source.includes('google')) {
    if (medium && (medium.includes('cpc') || medium.includes('ppc') || medium.includes('paid'))) {
      return 'google_paid';
    }
    return 'google_organic';
  }

  if (['twitter', 'x', 'pinterest', 'linkedin'].some((s) => source.includes(s))) {
    return 'other_social';
  }

  return;
}

function mapHostToChannel(host?: string): ChannelKey | undefined {
  if (!host) return;

  if (host.includes('instagram.com')) return 'instagram';
  if (host.includes('facebook.com')) return 'facebook';
  if (host.includes('tiktok.com')) return 'tiktok';

  if (isSearchEngine(host)) {
    return 'google_organic';
  }

  if (
    host.includes('twitter.com') ||
    host.includes('x.com') ||
    host.includes('pinterest.') ||
    host.includes('linkedin.com') ||
    host.includes('reddit.com')
  ) {
    return 'other_social';
  }

  return;
}

export function classifyChannelFromContext(args: {
  landingSite?: string;
  referringSite?: string;
  sourceName?: string;
}): ChannelKey {
  const landingSite = args.landingSite;
  const referringSite = args.referringSite;
  const sourceName = normalize(args.sourceName);

  // 1. UTM-based classification (highest priority)
  const utmFromLanding = parseUtmParams(landingSite);
  const utmFromReferrer = parseUtmParams(referringSite);

  const utmSource = normalize(utmFromLanding.utm_source || utmFromReferrer.utm_source);
  const utmMedium = normalize(utmFromLanding.utm_medium || utmFromReferrer.utm_medium);

  const utmChannel = mapUtmSourceToChannel(utmSource, utmMedium);
  if (utmChannel) {
    return utmChannel;
  }

  // 2. Referrer host-based classification
  const refHost = extractHost(referringSite);
  const hostChannel = mapHostToChannel(refHost);
  if (hostChannel) {
    return hostChannel;
  }

  // 3. landing_site host-based classification (if referrer missing)
  const landingHost = extractHost(landingSite);
  const landingChannel = mapHostToChannel(landingHost);
  if (landingChannel) {
    return landingChannel;
  }

  // 4. Fallback based on source_name / referrer presence
  if (!refHost && sourceName === 'web') {
    return 'direct';
  }

  if (refHost && !hostChannel) {
    return 'other_referral';
  }

  return 'unknown';
}