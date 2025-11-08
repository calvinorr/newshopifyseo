# Shopify Analytics Dashboard

A simplified, customizable analytics dashboard for Shopify stores. Built with Next.js, TypeScript, and Tailwind CSS.

## Features

- **Clean Dashboard**: Simplified interface showing key metrics without Shopify's complexity
- **Sales Analytics**: Revenue, orders, average order value, and trend charts
- **Product Performance**: Top-selling products with inventory levels and revenue data
- **Customer Insights**: Customer metrics, lifetime value, and geographic data
- **Real-time Data**: Direct integration with Shopify Admin API
- **Responsive Design**: Works on desktop and mobile devices
- **Customizable**: Easy to extend with custom metrics and visualizations

## Tech Stack

- **Frontend**: Next.js 14 with TypeScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Charts**: Recharts for data visualization
- **State Management**: Zustand
- **API Integration**: Shopify Admin API
- **Deployment**: Vercel-ready

## Getting Started

### Prerequisites

1. A Shopify store with admin access
2. Node.js 18+ installed
3. A Shopify private app with the following permissions:
   - `read_orders`
   - `read_products`
   - `read_customers`
   - `read_analytics`

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd shopify-analytics
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local
```

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Shopify Setup

1. **Create a Private App**:
   - Go to your Shopify admin → Apps → App and sales channel settings
   - Click "Develop apps" → "Create an app"
   - Give your app a name (e.g., "Analytics Dashboard")

2. **Configure API Access**:
   - Click "Configure Admin API scopes"
   - Enable the following read permissions:
     - Orders: `read_orders`
     - Products: `read_products`
     - Customers: `read_customers`
     - Analytics: `read_analytics`

3. **Get Your Access Token**:
   - Click "Install app"
   - Copy the "Admin API access token"

4. **Connect Your Store**:
   - Enter your store domain (e.g., `your-store.myshopify.com`)
   - Enter your access token
   - Click "Connect Store"

## Usage

### Dashboard Overview

The dashboard displays:

- **Metrics Cards**: Key performance indicators at a glance
- **Sales Chart**: Revenue and order trends over time
- **Customer Insights**: New vs returning customers, lifetime value
- **Product Table**: Top-performing products with inventory status

### Customization

#### Adding Custom Metrics

1. Update the `AnalyticsData` interface in `src/lib/shopify.ts`
2. Modify the API route in `src/app/api/analytics/route.ts`
3. Add new components in `src/components/dashboard/`

#### Styling

- Modify `src/app/globals.css` for global styles
- Update `tailwind.config.js` for theme customization
- Use shadcn/ui components for consistent design

## API Routes

- `POST /api/analytics` - Fetch analytics data from Shopify

## Environment Variables

```env
# Shopify Configuration (set via UI)
SHOPIFY_STORE_DOMAIN=your-store.myshopify.com
SHOPIFY_ACCESS_TOKEN=your-access-token

# Optional: Database for caching (future feature)
POSTGRES_URL=your-database-url
```

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Deploy with default settings
4. Set environment variables in Vercel dashboard

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
1. Check the GitHub issues
2. Review Shopify API documentation
3. Ensure your private app has correct permissions

## Roadmap

See [ENHANCEMENT_ROADMAP.md](./ENHANCEMENT_ROADMAP.md) for a comprehensive development plan including:

### Phase 1: Performance & Caching 🚀
- Redis caching layer for API responses
- Request optimization and rate limit management
- Improved loading states and UX

### Phase 2: Data Persistence & Historical Analytics 📊
- Database integration for historical data
- Advanced analytics and trend analysis
- Data export functionality

### Phase 3: Background Processing & Automation 🔄
- Background job processing
- Real-time updates via WebSockets
- Automated report generation

### Phase 4: Advanced Features & Intelligence 🧠
- AI-powered insights and anomaly detection
- Custom report builder
- Integration ecosystem

### Phase 5: Enterprise Features 🏢
- Multi-user support and role-based access
- Multi-store management
- Public API and white-label solutions

**Current Status**: Core analytics dashboard complete with real-time Shopify API integration, premium UI, demo system, and comprehensive help documentation.
