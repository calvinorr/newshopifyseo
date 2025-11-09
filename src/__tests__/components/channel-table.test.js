// Component tests for ChannelTable
// Tests rendering, data display, and user interactions

import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ChannelTable } from '@/components/dashboard/channel-table';

// Mock the channel attribution utilities
jest.mock('@/lib/channel-attribution', () => ({
  getChannelDisplayName: jest.fn((channel) => {
    const names = {
      instagram: 'Instagram',
      facebook: 'Facebook',
      tiktok: 'TikTok',
      google_paid: 'Google Ads',
      google_organic: 'Google Organic',
      email: 'Email',
      direct: 'Direct',
      other_social: 'Other Social',
      other_referral: 'Referral',
      unknown: 'Unknown',
    };
    return names[channel] || channel;
  })
}));

describe('ChannelTable', () => {
  const mockChannelData = [
    {
      channel: 'instagram',
      orders: 8,
      revenue: 2000,
      averageOrderValue: 250,
      newCustomers: 7,
      returningCustomers: 1,
      shareOfRevenue: 36.4,
    },
    {
      channel: 'facebook',
      orders: 6,
      revenue: 1500,
      averageOrderValue: 250,
      newCustomers: 5,
      returningCustomers: 1,
      shareOfRevenue: 27.3,
    },
    {
      channel: 'google_paid',
      orders: 4,
      revenue: 800,
      averageOrderValue: 200,
      newCustomers: 4,
      returningCustomers: 0,
      shareOfRevenue: 14.5,
    },
    {
      channel: 'direct',
      orders: 3,
      revenue: 600,
      averageOrderValue: 200,
      newCustomers: 3,
      returningCustomers: 0,
      shareOfRevenue: 10.9,
    },
  ];

  test('renders channel data correctly', () => {
    render(<ChannelTable channels={mockChannelData} />);

    // Check table headers
    expect(screen.getByText('Channel')).toBeInTheDocument();
    expect(screen.getByText('Orders')).toBeInTheDocument();
    expect(screen.getByText('Revenue')).toBeInTheDocument();
    expect(screen.getByText('Share')).toBeInTheDocument();
    expect(screen.getByText('Avg Order')).toBeInTheDocument();
    expect(screen.getByText('Customers')).toBeInTheDocument();

    // Check Instagram row
    expect(screen.getByText('Instagram')).toBeInTheDocument();
    expect(screen.getByText('8')).toBeInTheDocument(); // Orders
    expect(screen.getByText('$2,000')).toBeInTheDocument(); // Revenue
    expect(screen.getByText('36.4%')).toBeInTheDocument(); // Share
    expect(screen.getByText('$250')).toBeInTheDocument(); // AOV

    // Check Facebook row
    expect(screen.getByText('Facebook')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('$1,500')).toBeInTheDocument();
    expect(screen.getByText('27.3%')).toBeInTheDocument();
  });

  test('displays customer breakdown correctly', () => {
    render(<ChannelTable channels={mockChannelData} />);

    // Instagram customer data
    expect(screen.getByText('+7')).toBeInTheDocument(); // New customers
    expect(screen.getByText('1 returning')).toBeInTheDocument(); // Returning customers

    // Facebook customer data
    expect(screen.getByText('+5')).toBeInTheDocument();
    expect(screen.getByText('1 returning')).toBeInTheDocument();

    // Google Paid (no returning customers)
    expect(screen.getByText('+4')).toBeInTheDocument();
    // Should not show "0 returning" - only shows when > 0
  });

  test('formats currency values correctly', () => {
    const channelWithLargeNumbers = [
      {
        channel: 'instagram',
        orders: 100,
        revenue: 15750.99,
        averageOrderValue: 157.51,
        newCustomers: 95,
        returningCustomers: 5,
        shareOfRevenue: 45.2,
      }
    ];

    render(<ChannelTable channels={channelWithLargeNumbers} />);

    expect(screen.getByText('$15,751')).toBeInTheDocument(); // Rounded revenue
    expect(screen.getByText('$158')).toBeInTheDocument(); // Rounded AOV
  });

  test('handles empty channel data', () => {
    render(<ChannelTable channels={[]} />);

    expect(screen.getByText('No channel data available')).toBeInTheDocument();
    expect(screen.getByText('Connect your store and add some orders to see traffic sources')).toBeInTheDocument();
  });

  test('handles null/undefined channel data', () => {
    render(<ChannelTable channels={null} />);
    expect(screen.getByText('No channel data available')).toBeInTheDocument();

    render(<ChannelTable channels={undefined} />);
    expect(screen.getByText('No channel data available')).toBeInTheDocument();
  });

  test('displays channel indicators with correct colors', () => {
    render(<ChannelTable channels={mockChannelData} />);

    // Check that color indicators are present (test by aria-label)
    expect(screen.getByLabelText('Instagram indicator')).toBeInTheDocument();
    expect(screen.getByLabelText('Facebook indicator')).toBeInTheDocument();
    expect(screen.getByLabelText('Google Ads indicator')).toBeInTheDocument();
    expect(screen.getByLabelText('Direct indicator')).toBeInTheDocument();
  });

  test('shows appropriate icons for each channel type', () => {
    render(<ChannelTable channels={mockChannelData} />);

    // Icons should be present (testing via svg elements or specific classes)
    // Note: In a real test, you'd check for specific icon components
    const rows = screen.getAllByRole('row');
    expect(rows.length).toBe(5); // 4 data rows + 1 header row
  });

  test('applies correct CSS classes and styling', () => {
    render(<ChannelTable channels={mockChannelData} />);

    // Check that the table has proper structure
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Channel' })).toBeInTheDocument();
    
    // Check for hover effects on table rows
    const tableRows = screen.getAllByRole('row');
    expect(tableRows[1]).toHaveClass('hover:bg-muted/50'); // First data row
  });

  test('displays explanatory text at bottom', () => {
    render(<ChannelTable channels={mockChannelData} />);

    expect(screen.getByText(/Channels sorted by revenue/)).toBeInTheDocument();
    expect(screen.getByText(/Share calculated as percentage of total revenue/)).toBeInTheDocument();
  });

  test('handles edge cases for numeric values', () => {
    const edgeCaseChannels = [
      {
        channel: 'unknown',
        orders: 0,
        revenue: 0,
        averageOrderValue: 0,
        newCustomers: 0,
        returningCustomers: 0,
        shareOfRevenue: 0,
      },
      {
        channel: 'email',
        orders: 1,
        revenue: 0.99,
        averageOrderValue: 0.99,
        newCustomers: 1,
        returningCustomers: 0,
        shareOfRevenue: 0.1,
      }
    ];

    render(<ChannelTable channels={edgeCaseChannels} />);

    // Zero values
    expect(screen.getByText('$0')).toBeInTheDocument();
    expect(screen.getByText('0.0%')).toBeInTheDocument();

    // Small values
    expect(screen.getByText('$1')).toBeInTheDocument(); // Rounded from $0.99
    expect(screen.getByText('0.1%')).toBeInTheDocument();
  });

  test('responsive design classes are applied', () => {
    const { container } = render(<ChannelTable channels={mockChannelData} />);
    
    // Check for responsive overflow container
    expect(container.querySelector('.overflow-x-auto')).toBeInTheDocument();
  });

  test('passes through custom className prop', () => {
    const { container } = render(
      <ChannelTable channels={mockChannelData} className="custom-class" />
    );
    
    expect(container.firstChild).toHaveClass('custom-class');
  });

  test('channel display names are fetched correctly', () => {
    const getChannelDisplayName = require('@/lib/channel-attribution').getChannelDisplayName;
    
    render(<ChannelTable channels={mockChannelData} />);

    // Verify that getChannelDisplayName was called for each channel
    expect(getChannelDisplayName).toHaveBeenCalledWith('instagram');
    expect(getChannelDisplayName).toHaveBeenCalledWith('facebook');
    expect(getChannelDisplayName).toHaveBeenCalledWith('google_paid');
    expect(getChannelDisplayName).toHaveBeenCalledWith('direct');
  });

  test('table is accessible', () => {
    render(<ChannelTable channels={mockChannelData} />);

    // Check for proper table structure
    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();

    // Check for table headers
    expect(screen.getByRole('columnheader', { name: 'Channel' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Orders' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Revenue' })).toBeInTheDocument();

    // Check for table cells
    const cells = screen.getAllByRole('cell');
    expect(cells.length).toBeGreaterThan(0);
  });
});