// Unit tests for channel attribution logic
// Note: Using .js extension for simpler Jest setup, importing compiled TypeScript

const { 
  parseUtmParams, 
  extractDomain, 
  normalizeUtmSource,
  classifyChannelFromUrl,
  classifyOrderChannel,
  getChannelDisplayName,
  testChannelClassification
} = require('../../lib/channel-attribution.ts');

describe('Channel Attribution Logic', () => {
  
  describe('parseUtmParams', () => {
    test('parses standard UTM parameters from query string', () => {
      const url = 'https://example.com?utm_source=instagram&utm_medium=social&utm_campaign=bio_link';
      const result = parseUtmParams(url);
      
      expect(result).toEqual({
        utm_source: 'instagram',
        utm_medium: 'social',
        utm_campaign: 'bio_link'
      });
    });

    test('parses UTM parameters from URL fragment', () => {
      const url = 'https://example.com#utm_source=facebook&utm_medium=social';
      const result = parseUtmParams(url);
      
      expect(result.utm_source).toBe('facebook');
      expect(result.utm_medium).toBe('social');
    });

    test('handles partial UTM parameters', () => {
      const url = 'https://example.com?utm_source=instagram&other_param=value';
      const result = parseUtmParams(url);
      
      expect(result.utm_source).toBe('instagram');
      expect(result.utm_medium).toBeUndefined();
      expect(result.utm_campaign).toBeUndefined();
    });

    test('handles malformed URLs gracefully', () => {
      expect(parseUtmParams('not-a-url')).toEqual({});
      expect(parseUtmParams('')).toEqual({});
      expect(parseUtmParams(null)).toEqual({});
      expect(parseUtmParams(undefined)).toEqual({});
    });

    test('decodes URL-encoded UTM parameters', () => {
      const url = 'https://example.com?utm_source=instagram&utm_campaign=summer%20sale';
      const result = parseUtmParams(url);
      
      expect(result.utm_campaign).toBe('summer sale');
    });
  });

  describe('extractDomain', () => {
    test('extracts domain from complete URLs', () => {
      expect(extractDomain('https://l.instagram.com/')).toBe('l.instagram.com');
      expect(extractDomain('http://facebook.com/page')).toBe('facebook.com');
      expect(extractDomain('https://www.tiktok.com/path?query=1')).toBe('www.tiktok.com');
    });

    test('extracts domain from URLs without protocol', () => {
      expect(extractDomain('instagram.com')).toBe('instagram.com');
      expect(extractDomain('facebook.com/page')).toBe('facebook.com');
    });

    test('converts to lowercase', () => {
      expect(extractDomain('https://INSTAGRAM.COM/')).toBe('instagram.com');
      expect(extractDomain('Facebook.COM')).toBe('facebook.com');
    });

    test('handles invalid URLs', () => {
      expect(extractDomain('')).toBeNull();
      expect(extractDomain('invalid-domain')).toBe('invalid-domain');
      expect(extractDomain(null)).toBeNull();
      expect(extractDomain(undefined)).toBeNull();
    });
  });

  describe('normalizeUtmSource', () => {
    test('normalizes Instagram variations', () => {
      expect(normalizeUtmSource('ig')).toBe('instagram');
      expect(normalizeUtmSource('insta')).toBe('instagram');
      expect(normalizeUtmSource('instagram_stories')).toBe('instagram');
      expect(normalizeUtmSource('instagram_ads')).toBe('instagram');
      expect(normalizeUtmSource('instagram')).toBe('instagram');
    });

    test('normalizes Facebook variations', () => {
      expect(normalizeUtmSource('fb')).toBe('facebook');
      expect(normalizeUtmSource('facebook_ads')).toBe('facebook');
      expect(normalizeUtmSource('meta')).toBe('facebook');
      expect(normalizeUtmSource('facebook')).toBe('facebook');
    });

    test('normalizes Google variations', () => {
      expect(normalizeUtmSource('google_ads')).toBe('google');
      expect(normalizeUtmSource('googleads')).toBe('google');
      expect(normalizeUtmSource('adwords')).toBe('google');
      expect(normalizeUtmSource('google_adwords')).toBe('google');
    });

    test('normalizes email variations', () => {
      expect(normalizeUtmSource('newsletter')).toBe('email');
      expect(normalizeUtmSource('email_campaign')).toBe('email');
      expect(normalizeUtmSource('mailchimp')).toBe('email');
      expect(normalizeUtmSource('klaviyo')).toBe('email');
    });

    test('handles case insensitivity', () => {
      expect(normalizeUtmSource('IG')).toBe('instagram');
      expect(normalizeUtmSource('FB')).toBe('facebook');
      expect(normalizeUtmSource('GOOGLE_ADS')).toBe('google');
    });

    test('returns original value for unknown sources', () => {
      expect(normalizeUtmSource('unknown_source')).toBe('unknown_source');
      expect(normalizeUtmSource('custom_platform')).toBe('custom_platform');
    });

    test('handles empty/invalid input', () => {
      expect(normalizeUtmSource('')).toBe('');
      expect(normalizeUtmSource(null)).toBe('');
      expect(normalizeUtmSource(undefined)).toBe('');
    });
  });

  describe('classifyChannelFromUrl', () => {
    test('classifies Instagram via UTM source', () => {
      expect(classifyChannelFromUrl('', 'instagram')).toBe('instagram');
      expect(classifyChannelFromUrl('', 'ig')).toBe('instagram');
      expect(classifyChannelFromUrl('', 'insta')).toBe('instagram');
      expect(classifyChannelFromUrl('', 'instagram_stories')).toBe('instagram');
    });

    test('classifies Instagram via domain', () => {
      expect(classifyChannelFromUrl('https://l.instagram.com/')).toBe('instagram');
      expect(classifyChannelFromUrl('https://instagram.com/')).toBe('instagram');
      expect(classifyChannelFromUrl('https://m.instagram.com/')).toBe('instagram');
    });

    test('classifies Facebook via UTM and domain', () => {
      expect(classifyChannelFromUrl('', 'facebook')).toBe('facebook');
      expect(classifyChannelFromUrl('', 'fb')).toBe('facebook');
      expect(classifyChannelFromUrl('', 'meta')).toBe('facebook');
      expect(classifyChannelFromUrl('https://facebook.com/')).toBe('facebook');
      expect(classifyChannelFromUrl('https://m.facebook.com/')).toBe('facebook');
    });

    test('classifies TikTok correctly', () => {
      expect(classifyChannelFromUrl('', 'tiktok')).toBe('tiktok');
      expect(classifyChannelFromUrl('https://tiktok.com/')).toBe('tiktok');
      expect(classifyChannelFromUrl('https://m.tiktok.com/')).toBe('tiktok');
    });

    test('distinguishes Google Paid vs Organic', () => {
      // Google Paid (UTM source + paid medium)
      expect(classifyChannelFromUrl('', 'google', 'cpc')).toBe('google_paid');
      expect(classifyChannelFromUrl('', 'google', 'ppc')).toBe('google_paid');
      expect(classifyChannelFromUrl('', 'google_ads', 'paid')).toBe('google_paid');
      expect(classifyChannelFromUrl('', 'adwords', 'cpc')).toBe('google_paid');
      
      // Google Organic (domain without paid medium)
      expect(classifyChannelFromUrl('https://google.com/search')).toBe('google_organic');
      expect(classifyChannelFromUrl('https://google.co.uk/search')).toBe('google_organic');
      expect(classifyChannelFromUrl('', 'google', 'organic')).toBe('unknown'); // Not explicitly handled
    });

    test('classifies email campaigns', () => {
      expect(classifyChannelFromUrl('', 'email')).toBe('email');
      expect(classifyChannelFromUrl('', 'newsletter')).toBe('email');
      expect(classifyChannelFromUrl('', 'mailchimp')).toBe('email');
      expect(classifyChannelFromUrl('', '', 'email')).toBe('email');
    });

    test('classifies other search engines as organic', () => {
      expect(classifyChannelFromUrl('https://bing.com/search')).toBe('google_organic');
      expect(classifyChannelFromUrl('https://yahoo.com/search')).toBe('google_organic');
      expect(classifyChannelFromUrl('https://duckduckgo.com/')).toBe('google_organic');
    });

    test('classifies other social platforms', () => {
      expect(classifyChannelFromUrl('https://twitter.com/')).toBe('other_social');
      expect(classifyChannelFromUrl('https://x.com/')).toBe('other_social');
      expect(classifyChannelFromUrl('https://linkedin.com/')).toBe('other_social');
      expect(classifyChannelFromUrl('https://pinterest.com/')).toBe('other_social');
      expect(classifyChannelFromUrl('', 'twitter')).toBe('other_social');
      expect(classifyChannelFromUrl('', 'linkedin')).toBe('other_social');
      expect(classifyChannelFromUrl('', '', 'social')).toBe('other_social');
    });

    test('classifies unknown domains as referral', () => {
      expect(classifyChannelFromUrl('https://random-site.com/')).toBe('other_referral');
      expect(classifyChannelFromUrl('https://some-blog.net/article')).toBe('other_referral');
    });

    test('returns unknown for empty/invalid input', () => {
      expect(classifyChannelFromUrl('')).toBe('unknown');
      expect(classifyChannelFromUrl('', '', '')).toBe('unknown');
    });
  });

  describe('classifyOrderChannel', () => {
    test('classifies Instagram order via UTM', () => {
      const order = {
        referring_site: 'https://example.com?utm_source=instagram&utm_medium=social',
        landing_site: 'https://store.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('instagram');
    });

    test('classifies Instagram order via domain', () => {
      const order = {
        referring_site: 'https://l.instagram.com/',
        landing_site: 'https://store.myshopify.com/products/shirt',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('instagram');
    });

    test('classifies direct traffic correctly', () => {
      const order = {
        referring_site: null,
        landing_site: 'https://store.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('direct');
      
      const order2 = {
        referring_site: '',
        landing_site: 'https://store.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order2)).toBe('direct');
    });

    test('tries landing site UTMs when referring site has none', () => {
      const order = {
        referring_site: 'https://some-site.com/',
        landing_site: 'https://store.myshopify.com/?utm_source=facebook&utm_medium=ad',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('facebook');
    });

    test('handles missing order data gracefully', () => {
      expect(classifyOrderChannel({})).toBe('unknown');
      expect(classifyOrderChannel({
        referring_site: null,
        landing_site: null,
        source_name: null
      })).toBe('unknown');
    });

    test('prioritizes referring_site over landing_site', () => {
      const order = {
        referring_site: 'https://instagram.com/',
        landing_site: 'https://store.myshopify.com/?utm_source=facebook',
        source_name: 'web'
      };
      // Should classify as Instagram based on referring_site, not Facebook from landing_site
      expect(classifyOrderChannel(order)).toBe('instagram');
    });
  });

  describe('getChannelDisplayName', () => {
    test('returns proper display names', () => {
      expect(getChannelDisplayName('instagram')).toBe('Instagram');
      expect(getChannelDisplayName('facebook')).toBe('Facebook');
      expect(getChannelDisplayName('tiktok')).toBe('TikTok');
      expect(getChannelDisplayName('google_paid')).toBe('Google Ads');
      expect(getChannelDisplayName('google_organic')).toBe('Google Organic');
      expect(getChannelDisplayName('email')).toBe('Email');
      expect(getChannelDisplayName('direct')).toBe('Direct');
      expect(getChannelDisplayName('other_social')).toBe('Other Social');
      expect(getChannelDisplayName('other_referral')).toBe('Referral');
      expect(getChannelDisplayName('unknown')).toBe('Unknown');
    });
  });

  describe('testChannelClassification', () => {
    test('provides comprehensive test results', () => {
      const result = testChannelClassification(
        'https://l.instagram.com/',
        'instagram'
      );
      
      expect(result).toHaveProperty('url');
      expect(result).toHaveProperty('utmParams');
      expect(result).toHaveProperty('domain');
      expect(result).toHaveProperty('channel');
      expect(result).toHaveProperty('displayName');
      expect(result).toHaveProperty('matches');
      
      expect(result.channel).toBe('instagram');
      expect(result.displayName).toBe('Instagram');
      expect(result.matches).toBe(true);
    });
  });

  describe('Edge Cases and Error Handling', () => {
    test('handles null and undefined inputs safely', () => {
      expect(() => parseUtmParams(null)).not.toThrow();
      expect(() => extractDomain(undefined)).not.toThrow();
      expect(() => normalizeUtmSource(null)).not.toThrow();
      expect(() => classifyChannelFromUrl(null, undefined, null)).not.toThrow();
      expect(() => classifyOrderChannel(null)).not.toThrow();
    });

    test('handles special characters in UTM parameters', () => {
      const url = 'https://example.com?utm_source=instagram&utm_campaign=50%25+off&utm_medium=social';
      const result = parseUtmParams(url);
      
      expect(result.utm_source).toBe('instagram');
      expect(result.utm_medium).toBe('social');
      expect(result.utm_campaign).toBe('50% off');
    });

    test('handles very long URLs', () => {
      const longUrl = 'https://example.com/' + 'a'.repeat(1000) + '?utm_source=instagram';
      const result = parseUtmParams(longUrl);
      
      expect(result.utm_source).toBe('instagram');
    });

    test('handles case variations in domains', () => {
      expect(classifyChannelFromUrl('https://L.INSTAGRAM.COM/')).toBe('instagram');
      expect(classifyChannelFromUrl('https://FACEBOOK.COM/')).toBe('facebook');
    });
  });
});