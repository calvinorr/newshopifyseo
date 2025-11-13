'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ProductMetrics } from "@/lib/shopify";

interface ProductsTableProps {
  products: ProductMetrics[];
  title?: string;
}

export function ProductsTable({ products, title = "Top Products" }: ProductsTableProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  };

  const getInventoryStatus = (level: number) => {
    if (level === 0) return { label: 'Out of Stock', variant: 'destructive' as const };
    if (level < 10) return { label: 'Low Stock', variant: 'secondary' as const };
    return { label: 'In Stock', variant: 'default' as const };
  };

  const sortedProducts = [...products].sort((a, b) => b.totalRevenue - a.totalRevenue);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead className="text-right">Sales</TableHead>
              <TableHead className="text-right">Revenue</TableHead>
              <TableHead className="text-right">Inventory</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedProducts.map((product, index) => {
              const inventoryStatus = getInventoryStatus(product.inventoryLevel);
              return (
                <TableRow key={`${product.id}-${index}`}>
                  <TableCell className="font-medium">
                    <div className="max-w-[200px] truncate" title={product.title}>
                      {product.title}
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    {new Intl.NumberFormat('en-US').format(product.totalSales)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(product.totalRevenue)}
                  </TableCell>
                  <TableCell className="text-right">
                    {new Intl.NumberFormat('en-US').format(product.inventoryLevel)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={inventoryStatus.variant}>
                      {inventoryStatus.label}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {sortedProducts.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No product data available
          </div>
        )}
      </CardContent>
    </Card>
  );
}