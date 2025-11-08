# Vercel Deployment Guide - Shopify Analytics Pro

## Prerequisites

1. **GitHub Account** - Your code needs to be in a GitHub repository
2. **Vercel Account** - Sign up at [vercel.com](https://vercel.com) (free tier available)
3. **Shopify Store** - With admin access to create private apps

## Step 1: Prepare Your Repository

### 1.1 Commit Your Changes
```bash
# Make sure all changes are committed
git add .
git commit -m "Add comprehensive enhancement roadmap and update README"
```

### 1.2 Push to GitHub
```bash
# Create a new repository on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/shopify-analytics-pro.git
git branch -M main
git push -u origin main
```

## Step 2: Deploy to Vercel

### 2.1 Connect GitHub Repository
1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"New Project"**
3. **Import Git Repository** - Select your `shopify-analytics-pro` repository
4. Click **"Import"**

### 2.2 Configure Build Settings
Vercel should auto-detect Next.js settings:
- **Framework Preset**: Next.js
- **Root Directory**: `./` (leave default)
- **Build Command**: `npm run build` (auto-detected)
- **Output Directory**: `.next` (auto-detected)
- **Install Command**: `npm install` (auto-detected)

### 2.3 Environment Variables (Optional)
For now, leave environment variables empty since the app configures Shopify credentials through the UI.

Click **"Deploy"** to start the deployment.

## Step 3: Post-Deployment Setup

### 3.1 Get Your Live URL
After deployment completes (2-3 minutes), you'll get a live URL like:
```
https://shopify-analytics-pro-xyz123.vercel.app
```

### 3.2 Test Your Deployment
1. Visit your live URL
2. Click **"Preview Dashboard with Sample Data"** to test the demo
3. Click **"Need help getting your access token?"** to test the help system

## Step 4: Connect Your Shopify Store

### 4.1 Create Shopify Private App
1. Go to your Shopify admin → **Apps** → **App and sales channel settings**
2. Click **"Develop apps"** → **"Create an app"**
3. Name: `Analytics Dashboard Pro`
4. Click **"Configure Admin API scopes"**
5. Enable these permissions:
   - ✅ `read_orders`
   - ✅ `read_products` 
   - ✅ `read_customers`
   - ✅ `read_analytics`
6. Click **"Save"** → **"Install app"**
7. Copy the **"Admin API access token"**

### 4.2 Connect to Your Live App
1. Go to your live Vercel URL
2. Enter your store domain: `your-store.myshopify.com`
3. Enter your access token
4. Click **"Connect Store"**
5. Test with real data!

## Step 5: Custom Domain (Optional)

### 5.1 Add Custom Domain
1. In Vercel dashboard, go to your project
2. Click **"Settings"** → **"Domains"**
3. Add your domain (e.g., `analytics.yourdomain.com`)
4. Follow DNS configuration instructions

### 5.2 Update Shopify App Settings
If using a custom domain, update your Shopify private app:
1. Go to your private app settings
2. Update **"App URL"** to your custom domain
3. Save changes

## Vercel Features You Get

### ✅ Automatic Deployments
- Every push to `main` branch auto-deploys
- Preview deployments for pull requests
- Instant rollbacks if needed

### ✅ Global CDN
- Fast loading worldwide
- Automatic image optimization
- Edge caching for static assets

### ✅ Serverless Functions
- Your `/api/analytics` route runs as serverless function
- Automatic scaling based on traffic
- No server management needed

### ✅ Analytics & Monitoring
- Built-in Web Vitals monitoring
- Real-time function logs
- Performance insights

## Environment Variables (Future Use)

When you implement Phase 1 enhancements, you'll add:

```env
# Redis for caching
REDIS_URL=your-redis-url

# Database for historical data
DATABASE_URL=your-database-url

# Optional: Shopify App credentials (for OAuth)
SHOPIFY_API_KEY=your-api-key
SHOPIFY_API_SECRET=your-api-secret
```

Add these in Vercel dashboard: **Settings** → **Environment Variables**

## Troubleshooting

### Common Issues

**Build Fails**
```bash
# Check your local build works first
npm run build
```

**API Routes Not Working**
- Ensure your API routes are in `src/app/api/` directory
- Check function logs in Vercel dashboard

**Shopify Connection Issues**
- Verify your store domain format: `store-name.myshopify.com`
- Check access token has correct permissions
- Ensure private app is installed and active

### Vercel Limits (Free Tier)
- **Function Execution**: 10 seconds max
- **Function Memory**: 1024 MB
- **Bandwidth**: 100 GB/month
- **Build Time**: 45 minutes/month

These limits are generous for personal use. Upgrade to Pro if needed.

## Security Best Practices

### 1. Environment Variables
- Never commit `.env.local` to git (already in `.gitignore`)
- Use Vercel's environment variable system for sensitive data

### 2. API Security
- Your access tokens are only stored in browser localStorage
- API routes validate all inputs
- No sensitive data is logged

### 3. HTTPS
- Vercel provides automatic HTTPS
- All data transmission is encrypted

## Next Steps

1. **Test thoroughly** with your real Shopify data
2. **Monitor performance** using Vercel Analytics
3. **Implement Phase 1** enhancements (caching) when ready
4. **Set up monitoring** for production use

## Support

- **Vercel Docs**: [vercel.com/docs](https://vercel.com/docs)
- **Next.js Deployment**: [nextjs.org/docs/deployment](https://nextjs.org/docs/deployment)
- **Shopify API**: [shopify.dev/docs/admin-api](https://shopify.dev/docs/admin-api)

---

**Your app is now live and ready for production use!** 🚀

The current implementation is perfect for personal use and can handle moderate traffic. When you're ready to scale, refer to the [ENHANCEMENT_ROADMAP.md](./ENHANCEMENT_ROADMAP.md) for next steps.