'use client';

import dynamic from 'next/dynamic';

// Dynamically import the dashboard to avoid hydration issues
const AnalyticsDashboard = dynamic(
  () => import('@/components/dashboard/analytics-dashboard').then(mod => ({ default: mod.AnalyticsDashboard })),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }
);

export default function Home() {
  return <AnalyticsDashboard />;
}
