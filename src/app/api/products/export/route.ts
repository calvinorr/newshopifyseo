import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { shop, accessToken } = await request.json();

    if (!shop || !accessToken) {
      return NextResponse.json(
        { error: 'Missing shop domain or access token' },
        { status: 400 }
      );
    }

    // Direct fetch to Shopify Admin API
    const url = `https://${shop}/admin/api/2023-10/products.json?limit=250&fields=id,title,handle,body_html,vendor,product_type,tags,status,images,variants,created_at,updated_at`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'X-Shopify-Access-Token': accessToken,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Shopify API error: ${response.status}`);
    }

    const data = await response.json();

    return NextResponse.json({
      products: data.products,
      count: data.products.length,
      shop: shop
    });
    
  } catch (error) {
    console.error('Product export error:', error);
    return NextResponse.json(
      { error: 'Failed to export products' },
      { status: 500 }
    );
  }
}