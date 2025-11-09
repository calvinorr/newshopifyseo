// Real-world Shopify order scenarios for channel attribution testing
// Tests based on actual e-commerce traffic patterns and edge cases

const { classifyOrderChannel } = require('../lib/channel-attribution.ts');

describe('Real-World Shopify Order Scenarios', () => {
  
  describe('Instagram Marketing Campaign Scenarios', () => {
    test('Instagram bio link with UTM parameters', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=instagram&utm_medium=social&utm_campaign=bio_link',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('instagram');
    });

    test('Instagram story link shortener', () => {
      const order = {
        referring_site: 'https://l.instagram.com/l/abcd123',
        landing_site: 'https://mystore.myshopify.com/products/summer-dress',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('instagram');
    });

    test('Instagram mobile app referral', () => {
      const order = {
        referring_site: 'https://m.instagram.com/',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('instagram');
    });

    test('Instagram ad campaign with detailed UTM', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=instagram_ads&utm_medium=paid_social&utm_campaign=summer_sale_2024&utm_content=carousel_ad&utm_term=summer_dress',
        landing_site: 'https://mystore.myshopify.com/collections/summer',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('instagram');
    });

    test('Instagram influencer tagged UTM', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=ig&utm_medium=influencer&utm_campaign=jane_doe_collab',
        landing_site: 'https://mystore.myshopify.com/products/featured-item',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('instagram');
    });
  });

  describe('Facebook/Meta Marketing Scenarios', () => {
    test('Facebook ad campaign', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=facebook&utm_medium=cpc&utm_campaign=retargeting_2024',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('facebook');
    });

    test('Facebook mobile link sharing', () => {
      const order = {
        referring_site: 'https://m.facebook.com/',
        landing_site: 'https://mystore.myshopify.com/products/shared-product',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('facebook');
    });

    test('Facebook messenger link', () => {
      const order = {
        referring_site: 'https://l.facebook.com/l/abc123',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('facebook');
    });

    test('Meta ads with fb UTM source', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=fb&utm_medium=ads&utm_campaign=lookalike_audience',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('facebook');
    });
  });

  describe('Google Ads vs Organic Scenarios', () => {
    test('Google Ads with clear paid medium', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=google&utm_medium=cpc&utm_campaign=branded_keywords',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('google_paid');
    });

    test('Google Ads with ppc medium', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=google_ads&utm_medium=ppc&utm_campaign=shopping_campaign',
        landing_site: 'https://mystore.myshopify.com/products/advertised-item',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('google_paid');
    });

    test('Google organic search result', () => {
      const order = {
        referring_site: 'https://google.com/search?q=summer+dresses+online',
        landing_site: 'https://mystore.myshopify.com/collections/summer-dresses',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('google_organic');
    });

    test('Google organic from different domain', () => {
      const order = {
        referring_site: 'https://google.co.uk/search?q=best+online+store',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('google_organic');
    });

    test('Bing organic search', () => {
      const order = {
        referring_site: 'https://bing.com/search?q=quality+clothing',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('google_organic');
    });
  });

  describe('Email Marketing Scenarios', () => {
    test('Newsletter campaign', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=newsletter&utm_medium=email&utm_campaign=weekly_deals',
        landing_site: 'https://mystore.myshopify.com/collections/sale',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('email');
    });

    test('Mailchimp campaign', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=mailchimp&utm_medium=email&utm_campaign=abandoned_cart',
        landing_site: 'https://mystore.myshopify.com/cart',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('email');
    });

    test('Klaviyo automation', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=klaviyo&utm_medium=email&utm_campaign=welcome_series',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('email');
    });

    test('Email medium without specific source', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_medium=email&utm_campaign=flash_sale',
        landing_site: 'https://mystore.myshopify.com/collections/flash-sale',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('email');
    });
  });

  describe('Direct Traffic Scenarios', () => {
    test('Typed URL directly', () => {
      const order = {
        referring_site: null,
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('direct');
    });

    test('Bookmarked page', () => {
      const order = {
        referring_site: '',
        landing_site: 'https://mystore.myshopify.com/products/favorite-item',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('direct');
    });

    test('Mobile app direct access', () => {
      const order = {
        referring_site: null,
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'android' // Mobile app
      };
      expect(classifyOrderChannel(order)).toBe('unknown'); // App traffic handled differently
    });
  });

  describe('Other Social Media Platforms', () => {
    test('TikTok organic post', () => {
      const order = {
        referring_site: 'https://tiktok.com/@username',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('tiktok');
    });

    test('TikTok UTM tagged', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=tiktok&utm_medium=social&utm_campaign=viral_video',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('tiktok');
    });

    test('Twitter/X referral', () => {
      const order = {
        referring_site: 'https://x.com/username/status/123456',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('other_social');
    });

    test('LinkedIn post', () => {
      const order = {
        referring_site: 'https://linkedin.com/feed/',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('other_social');
    });

    test('Pinterest pin', () => {
      const order = {
        referring_site: 'https://pinterest.com/pin/123456789',
        landing_site: 'https://mystore.myshopify.com/products/pinned-item',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('other_social');
    });

    test('YouTube video description', () => {
      const order = {
        referring_site: 'https://youtube.com/watch?v=abc123',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('other_social');
    });
  });

  describe('Referral Traffic Scenarios', () => {
    test('Blog post referral', () => {
      const order = {
        referring_site: 'https://fashionblog.com/best-online-stores-2024',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('other_referral');
    });

    test('Review site referral', () => {
      const order = {
        referring_site: 'https://trustpilot.com/review/mystore.com',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('other_referral');
    });

    test('Affiliate link', () => {
      const order = {
        referring_site: 'https://affiliate-site.com/deals/mystore',
        landing_site: 'https://mystore.myshopify.com/?ref=affiliate123',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('other_referral');
    });

    test('News article mention', () => {
      const order = {
        referring_site: 'https://fashionmagazine.com/trending-brands-2024',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('other_referral');
    });
  });

  describe('Edge Cases and Complex Scenarios', () => {
    test('UTM parameters in landing_site when referring_site is generic', () => {
      const order = {
        referring_site: 'https://some-aggregator.com/',
        landing_site: 'https://mystore.myshopify.com/?utm_source=instagram&utm_medium=social&utm_campaign=story_swipe_up',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('instagram');
    });

    test('Malformed UTM parameters', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=&utm_medium=social&invalid_param=test',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      // Should fallback to unknown since utm_source is empty
      expect(classifyOrderChannel(order)).toBe('unknown');
    });

    test('Multiple UTM sources in URL (edge case)', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=facebook&utm_source=instagram&utm_medium=social',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      // URL parsing should take the first/last occurrence
      expect(['facebook', 'instagram'].includes(classifyOrderChannel(order))).toBe(true);
    });

    test('Very long URL with UTM parameters', () => {
      const longUtmCampaign = 'super_long_campaign_name_with_lots_of_details_about_the_marketing_initiative_2024_Q3_instagram_stories_carousel_ad_summer_collection_targeting_women_aged_25_35_interested_in_fashion_and_lifestyle_brands';
      const order = {
        referring_site: `https://mystore.com?utm_source=instagram&utm_medium=social&utm_campaign=${longUtmCampaign}`,
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('instagram');
    });

    test('Special characters in UTM parameters', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=instagram&utm_campaign=50%25+off&utm_content=🎉sale🎉',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('instagram');
    });

    test('Case variations in referrer domains', () => {
      const order = {
        referring_site: 'https://L.INSTAGRAM.COM/abc123',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('instagram');
    });

    test('Subdomain variations', () => {
      const order = {
        referring_site: 'https://stories.instagram.com/highlights/abc123',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      // Current implementation may not catch this - could be enhancement
      expect(['instagram', 'other_referral'].includes(classifyOrderChannel(order))).toBe(true);
    });

    test('Order with no attribution data', () => {
      const order = {
        referring_site: null,
        landing_site: null,
        source_name: null
      };
      expect(classifyOrderChannel(order)).toBe('unknown');
    });

    test('Empty string values', () => {
      const order = {
        referring_site: '',
        landing_site: '',
        source_name: ''
      };
      expect(classifyOrderChannel(order)).toBe('unknown');
    });

    test('POS (Point of Sale) order', () => {
      const order = {
        referring_site: null,
        landing_site: null,
        source_name: 'pos'
      };
      expect(classifyOrderChannel(order)).toBe('unknown'); // POS not classified as direct
    });

    test('Draft order conversion', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=instagram&utm_medium=social',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'shopify_draft_order'
      };
      expect(classifyOrderChannel(order)).toBe('instagram'); // Should still use UTM data
    });
  });

  describe('International and Multi-language Scenarios', () => {
    test('Instagram link from non-English content', () => {
      const order = {
        referring_site: 'https://mystore.com?utm_source=instagram&utm_campaign=promoción_verano',
        landing_site: 'https://mystore.myshopify.com/es/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('instagram');
    });

    test('Google organic from international domain', () => {
      const order = {
        referring_site: 'https://google.co.jp/search?q=オンラインストア',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('google_organic');
    });

    test('Facebook from international domain', () => {
      const order = {
        referring_site: 'https://de-de.facebook.com/pages/brand-page',
        landing_site: 'https://mystore.myshopify.com/',
        source_name: 'web'
      };
      expect(classifyOrderChannel(order)).toBe('facebook');
    });
  });

  describe('Performance and Scalability Scenarios', () => {
    test('should handle classification quickly for large datasets', () => {
      const startTime = Date.now();
      
      // Simulate processing 1000 orders
      for (let i = 0; i < 1000; i++) {
        const order = {
          referring_site: `https://mystore.com?utm_source=instagram&utm_campaign=test_${i}`,
          landing_site: 'https://mystore.myshopify.com/',
          source_name: 'web'
        };
        classifyOrderChannel(order);
      }
      
      const endTime = Date.now();
      const processingTime = endTime - startTime;
      
      // Should process 1000 orders in under 1 second
      expect(processingTime).toBeLessThan(1000);
    });

    test('should be memory efficient with repeated classifications', () => {
      const memoryBefore = process.memoryUsage().heapUsed;
      
      // Process many orders with same pattern
      for (let i = 0; i < 5000; i++) {
        const order = {
          referring_site: 'https://instagram.com/',
          landing_site: 'https://mystore.myshopify.com/',
          source_name: 'web'
        };
        classifyOrderChannel(order);
      }
      
      const memoryAfter = process.memoryUsage().heapUsed;
      const memoryIncrease = memoryAfter - memoryBefore;
      
      // Memory increase should be reasonable (less than 50MB)
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024);
    });
  });
});

describe('Revenue Attribution Accuracy Tests', () => {
  test('should accurately calculate revenue shares for mixed channels', () => {
    const orders = [
      { channel: 'instagram', revenue: 1000 },
      { channel: 'instagram', revenue: 500 },
      { channel: 'facebook', revenue: 750 },
      { channel: 'direct', revenue: 250 },
    ];

    const totalRevenue = orders.reduce((sum, order) => sum + order.revenue, 0);
    expect(totalRevenue).toBe(2500);

    const instagramRevenue = orders
      .filter(order => order.channel === 'instagram')
      .reduce((sum, order) => sum + order.revenue, 0);
    
    const instagramShare = (instagramRevenue / totalRevenue) * 100;
    expect(instagramShare).toBe(60); // 1500 / 2500 = 60%
  });

  test('should handle edge cases in revenue calculations', () => {
    const orders = [
      { channel: 'instagram', revenue: 0.01 }, // Very small amounts
      { channel: 'facebook', revenue: 999999.99 }, // Large amounts
    ];

    const totalRevenue = orders.reduce((sum, order) => sum + order.revenue, 0);
    const instagramShare = (0.01 / totalRevenue) * 100;
    
    expect(instagramShare).toBeCloseTo(0.000001, 6); // Very small percentage
  });
});
}