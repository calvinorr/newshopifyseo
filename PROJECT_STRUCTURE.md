# Project Structure

```
shopify-analytics/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── analytics/
│   │   │       └── route.ts          # API endpoint for fetching Shopify data
│   │   ├── globals.css               # Global styles with Tailwind CSS
│   │   ├── layout.tsx                # Root layout component
│   │   └── page.tsx                  # Main page (dashboard)
│   ├── components/
│   │   ├── dashboard/
│   │   │   ├── analytics-dashboard.tsx  # Main dashboard component
│   │   │   ├── metrics-card.tsx         # Reusable metrics card
│   │   │   ├── products-table.tsx       # Products performance table
│   │   │   └── sales-chart.tsx          # Sales visualization charts
│   │   ├── setup/
│   │   │   └── shopify-setup.tsx        # Shopify connection setup
│   │   └── ui/                          # shadcn/ui components
│   │       ├── alert.tsx
│   │       ├── badge.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── dialog.tsx
│   │       ├── dropdown-menu.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── select.tsx
│   │       └── table.tsx
│   └── lib/
│       ├── shopify.ts               # Shopify API client and types
│       ├── store.ts                 # Zustand state management
│       └── utils.ts                 # Utility functions
├── public/                          # Static assets
├── .env.local                       # Environment variables (not in git)
├── .env.local.example              # Environment variables template
├── components.json                  # shadcn/ui configuration
├── next.config.ts                   # Next.js configuration
├── package.json                     # Dependencies and scripts
├── postcss.config.mjs              # PostCSS configuration
├── tailwind.config.js              # Tailwind CSS configuration
├── tsconfig.json                    # TypeScript configuration
├── README.md                        # Project documentation
└── PROJECT_STRUCTURE.md            # This file
```

## Key Components

### 1. Analytics Dashboard (`analytics-dashboard.tsx`)
- Main dashboard component that orchestrates all other components
- Handles Shopify connection state
- Shows setup screen if not connected
- Displays loading states and error handling

### 2. Shopify Setup (`shopify-setup.tsx`)
- User-friendly interface for connecting Shopify store
- Validates store domain and access token
- Tests connection before saving credentials

### 3. Metrics Card (`metrics-card.tsx`)
- Reusable component for displaying key metrics
- Supports different formats (currency, percentage, number)
- Shows trend indicators and descriptions

### 4. Sales Chart (`sales-chart.tsx`)
- Interactive charts using Recharts
- Supports both line and bar chart types
- Custom tooltips and responsive design

### 5. Products Table (`products-table.tsx`)
- Displays product performance data
- Shows inventory status with color-coded badges
- Sortable by revenue performance

### 6. API Route (`api/analytics/route.ts`)
- Fetches data from Shopify Admin API
- Processes and aggregates analytics data
- Handles error cases and rate limiting

### 7. State Management (`store.ts`)
- Zustand store for global state
- Manages analytics data, loading states, and configuration
- Provides actions for data fetching and updates

### 8. Shopify Integration (`shopify.ts`)
- Shopify API client configuration
- Type definitions for analytics data
- Helper functions for API calls

## Data Flow

1. User connects Shopify store via setup component
2. Credentials stored in Zustand store
3. Dashboard triggers data fetch from API route
4. API route calls Shopify Admin API
5. Data processed and returned to frontend
6. Components render analytics visualizations

## Customization Points

- Add new metrics in `shopify.ts` types
- Create new dashboard components in `components/dashboard/`
- Extend API route for additional Shopify endpoints
- Modify charts and visualizations in existing components
- Add new pages for different analytics views