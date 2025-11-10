import { prisma } from './database'
import { classifyChannelFromUrl } from './channel-attribution'

interface WebhookPayload {
  id: string | number
  [key: string]: any
}

export async function processOrderWebhook(payload: WebhookPayload, topic: string, storeId: string) {
  const order = payload as any // TODO: Type this properly
  
  try {
    switch (topic) {
      case 'orders/create':
        await handleOrderCreated(order, storeId)
        break
      case 'orders/paid':
        await handleOrderPaid(order, storeId)
        break
      case 'orders/cancelled':
        await handleOrderCancelled(order, storeId)
        break
    }
  } catch (error) {
    console.error(`Error processing order webhook ${topic}:`, error)
    throw error
  }
}

async function handleOrderCreated(order: any, storeId: string) {
  // Create customer if doesn't exist
  let customer = null
  if (order.customer) {
    customer = await prisma.customer.upsert({
      where: { 
        id: order.customer.id.toString() 
      },
      update: {
        email: order.customer.email,
        firstName: order.customer.first_name,
        lastName: order.customer.last_name,
        phone: order.customer.phone,
        acceptsMarketing: order.customer.accepts_marketing,
        totalSpent: parseFloat(order.customer.total_spent || '0'),
        ordersCount: order.customer.orders_count || 0,
        updatedAt: new Date(order.customer.updated_at),
      },
      create: {
        id: order.customer.id.toString(),
        storeId,
        email: order.customer.email,
        firstName: order.customer.first_name,
        lastName: order.customer.last_name,
        phone: order.customer.phone,
        acceptsMarketing: order.customer.accepts_marketing,
        totalSpent: parseFloat(order.customer.total_spent || '0'),
        ordersCount: order.customer.orders_count || 0,
        state: order.customer.state,
        createdAt: new Date(order.customer.created_at),
        updatedAt: new Date(order.customer.updated_at),
      },
    })
  }

  // Extract UTM parameters from landing site or referring site
  const utmParams = extractUtmParameters(order.landing_site || order.referring_site)
  
  // Create order record
  const orderRecord = await prisma.order.create({
    data: {
      id: order.id.toString(),
      storeId,
      customerId: customer?.id,
      orderNumber: order.order_number || order.name,
      email: order.email,
      totalPrice: parseFloat(order.total_price),
      subtotalPrice: parseFloat(order.subtotal_price),
      totalTax: parseFloat(order.total_tax || '0'),
      totalShipping: parseFloat(order.total_shipping_price_set?.shop_money?.amount || '0'),
      financialStatus: order.financial_status,
      fulfillmentStatus: order.fulfillment_status,
      currency: order.currency,
      utmSource: utmParams.utm_source,
      utmMedium: utmParams.utm_medium,
      utmCampaign: utmParams.utm_campaign,
      createdAt: new Date(order.created_at),
      updatedAt: new Date(order.updated_at),
    },
  })

  // Create order items
  for (const lineItem of order.line_items) {
    await prisma.orderItem.create({
      data: {
        orderId: orderRecord.id,
        productId: lineItem.product_id.toString(),
        variantId: lineItem.variant_id?.toString(),
        title: lineItem.title,
        quantity: lineItem.quantity,
        price: parseFloat(lineItem.price),
      },
    })
  }

  // Create order analytics record with attribution
  const attributionChannel = classifyChannelFromUrl(
    order.referring_site || order.landing_site || '',
    utmParams.utm_source || undefined,
    utmParams.utm_medium || undefined
  )

  await prisma.orderAnalytics.create({
    data: {
      storeId,
      orderId: orderRecord.id,
      shippingCost: parseFloat(order.total_shipping_price_set?.shop_money?.amount || '0'),
      attributionChannel: attributionChannel,
    },
  })

  // Track customer touchpoint for purchase
  await prisma.customerTouchpoint.create({
    data: {
      storeId,
      customerId: customer?.id,
      sessionId: `order_${order.id}`,
      touchpointType: 'purchase',
      touchpointData: {
        orderId: order.id,
        orderValue: parseFloat(order.total_price),
      },
      utmSource: utmParams.utm_source,
      utmMedium: utmParams.utm_medium,
      utmCampaign: utmParams.utm_campaign,
      referrer: order.referring_site,
    },
  })
}

async function handleOrderPaid(order: any, storeId: string) {
  // Update order financial status
  await prisma.order.update({
    where: { id: order.id.toString() },
    data: {
      financialStatus: order.financial_status,
      updatedAt: new Date(order.updated_at),
    },
  })

  // Update customer total spent if customer exists
  if (order.customer) {
    await prisma.customer.update({
      where: { id: order.customer.id.toString() },
      data: {
        totalSpent: parseFloat(order.customer.total_spent || '0'),
        ordersCount: order.customer.orders_count || 0,
      },
    })
  }
}

async function handleOrderCancelled(order: any, storeId: string) {
  await prisma.order.update({
    where: { id: order.id.toString() },
    data: {
      financialStatus: order.financial_status,
      updatedAt: new Date(order.updated_at),
    },
  })
}

export async function processProductWebhook(payload: WebhookPayload, topic: string, storeId: string) {
  const product = payload as any
  
  try {
    switch (topic) {
      case 'products/create':
      case 'products/update':
        await handleProductUpsert(product, storeId)
        break
    }
  } catch (error) {
    console.error(`Error processing product webhook ${topic}:`, error)
    throw error
  }
}

async function handleProductUpsert(product: any, storeId: string) {
  await prisma.product.upsert({
    where: { id: product.id.toString() },
    update: {
      name: product.title,
      handle: product.handle,
      status: product.status,
      vendor: product.vendor,
      productType: product.product_type,
      tags: product.tags?.split(',').map((tag: string) => tag.trim()) || [],
      price: parseFloat(product.variants?.[0]?.price || '0'),
      compareAtPrice: product.variants?.[0]?.compare_at_price ? parseFloat(product.variants[0].compare_at_price) : null,
      imageUrl: product.image?.src,
      updatedAt: new Date(product.updated_at),
    },
    create: {
      id: product.id.toString(),
      storeId,
      name: product.title,
      handle: product.handle,
      status: product.status,
      vendor: product.vendor,
      productType: product.product_type,
      tags: product.tags?.split(',').map((tag: string) => tag.trim()) || [],
      price: parseFloat(product.variants?.[0]?.price || '0'),
      compareAtPrice: product.variants?.[0]?.compare_at_price ? parseFloat(product.variants[0].compare_at_price) : null,
      imageUrl: product.image?.src,
      createdAt: new Date(product.created_at),
      updatedAt: new Date(product.updated_at),
    },
  })

  // Handle product variants
  for (const variant of product.variants || []) {
    await prisma.productVariant.upsert({
      where: { id: variant.id.toString() },
      update: {
        sku: variant.sku,
        title: variant.title,
        price: parseFloat(variant.price),
        inventory: variant.inventory_quantity,
        weight: variant.weight ? parseFloat(variant.weight) : null,
      },
      create: {
        id: variant.id.toString(),
        productId: product.id.toString(),
        sku: variant.sku,
        title: variant.title,
        price: parseFloat(variant.price),
        inventory: variant.inventory_quantity,
        weight: variant.weight ? parseFloat(variant.weight) : null,
      },
    })
  }
}

function extractUtmParameters(url: string | null): Record<string, string | null> {
  if (!url) return { utm_source: null, utm_medium: null, utm_campaign: null }
  
  try {
    const urlObj = new URL(url)
    return {
      utm_source: urlObj.searchParams.get('utm_source'),
      utm_medium: urlObj.searchParams.get('utm_medium'),
      utm_campaign: urlObj.searchParams.get('utm_campaign'),
      utm_content: urlObj.searchParams.get('utm_content'),
      utm_term: urlObj.searchParams.get('utm_term'),
    }
  } catch {
    return { utm_source: null, utm_medium: null, utm_campaign: null }
  }
}