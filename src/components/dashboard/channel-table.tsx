'use client';

import { ChannelMetrics, ChannelKey } from '@/lib/shopify';
import { getChannelDisplayName } from '@/lib/channel-attribution';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Instagram, 
  Facebook, 
  Video,
  Search, 
  Mail, 
  MousePointer, 
  Share2, 
  ExternalLink,
  HelpCircle 
} from 'lucide-react';

interface ChannelTableProps {
  channels: ChannelMetrics[];
  className?: string;
}

function getChannelIcon(channel: ChannelKey) {
  const iconProps = { className: "w-4 h-4" };
  
  switch (channel) {
    case 'instagram':
      return <Instagram {...iconProps} />;
    case 'facebook':
      return <Facebook {...iconProps} />;
    case 'tiktok':
      return <Video {...iconProps} />;
    case 'google_paid':
    case 'google_organic':
      return <Search {...iconProps} />;
    case 'email':
      return <Mail {...iconProps} />;
    case 'direct':
      return <MousePointer {...iconProps} />;
    case 'other_social':
      return <Share2 {...iconProps} />;
    case 'other_referral':
      return <ExternalLink {...iconProps} />;
    case 'unknown':
    default:
      return <HelpCircle {...iconProps} />;
  }
}

function getChannelColor(channel: ChannelKey): string {
  const colors: Record<ChannelKey, string> = {
    instagram: 'bg-gradient-to-r from-purple-500 to-pink-500',
    facebook: 'bg-blue-600',
    tiktok: 'bg-black',
    google_paid: 'bg-green-600',
    google_organic: 'bg-blue-500',
    email: 'bg-purple-600',
    direct: 'bg-gray-600',
    other_social: 'bg-orange-500',
    other_referral: 'bg-yellow-600',
    unknown: 'bg-gray-400',
  };
  return colors[channel];
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

export function ChannelTable({ channels, className }: ChannelTableProps) {
  if (!channels || channels.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <HelpCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>No channel data available</p>
        <p className="text-sm">Connect your store and add some orders to see traffic sources</p>
      </div>
    );
  }

  return (
    <div className={`overflow-x-auto ${className || ''}`}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Channel</TableHead>
            <TableHead className="text-right">Orders</TableHead>
            <TableHead className="text-right">Revenue</TableHead>
            <TableHead className="text-right">Share</TableHead>
            <TableHead className="text-right">Avg Order</TableHead>
            <TableHead className="text-right">Customers</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {channels.map((channel) => (
            <TableRow key={channel.channel} className="hover:bg-muted/50">
              <TableCell>
                <div className="flex items-center space-x-3">
                  <div 
                    className={`w-3 h-3 rounded-full flex-shrink-0 ${getChannelColor(channel.channel)}`}
                    aria-label={`${getChannelDisplayName(channel.channel)} indicator`}
                  />
                  <div className="flex items-center space-x-2">
                    {getChannelIcon(channel.channel)}
                    <span className="font-medium">
                      {getChannelDisplayName(channel.channel)}
                    </span>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-right font-mono">
                {channel.orders.toLocaleString()}
              </TableCell>
              <TableCell className="text-right font-medium">
                {formatCurrency(channel.revenue)}
              </TableCell>
              <TableCell className="text-right">
                <Badge 
                  variant="secondary" 
                  className="font-mono"
                >
                  {formatPercentage(channel.shareOfRevenue)}
                </Badge>
              </TableCell>
              <TableCell className="text-right font-mono text-muted-foreground">
                {formatCurrency(channel.averageOrderValue)}
              </TableCell>
              <TableCell className="text-right">
                <div className="text-sm">
                  <div className="text-green-600 font-medium">
                    +{channel.newCustomers}
                  </div>
                  {channel.returningCustomers > 0 && (
                    <div className="text-blue-600">
                      {channel.returningCustomers} returning
                    </div>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      
      <div className="mt-4 text-xs text-muted-foreground">
        <p>Channels sorted by revenue (highest first). Share calculated as percentage of total revenue.</p>
      </div>
    </div>
  );
}