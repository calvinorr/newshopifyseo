import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { prisma } from '@/lib/database'
import { addJob } from '@/lib/queue'

const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || ''

function verifyWebhook(data: string, signature: string): boolean {
  const hmac = crypto.createHmac('sha256', WEBHOOK_SECRET)
  hmac.update(data)
  const calculatedSignature = hmac.digest('base64')
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'base64'),
    Buffer.from(calculatedSignature, 'base64')
  )
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('x-shopify-hmac-sha256')
    const topic = request.headers.get('x-shopify-topic')
    const shop = request.headers.get('x-shopify-shop-domain')

    if (!signature || !topic || !shop) {
      return NextResponse.json({ error: 'Missing required headers' }, { status: 400 })
    }

    // Verify webhook signature
    if (!verifyWebhook(body, signature)) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
    }

    const payload = JSON.parse(body)

    // Log webhook receipt
    await prisma.event.create({
      data: {
        storeId: await getStoreIdByDomain(shop),
        eventType: `webhook_${topic}`,
        eventData: payload,
        source: 'shopify_webhook',
      },
    })

    // Queue webhook processing job (AC-2A-5: <5 second delay)
    await addJob('webhook_processing', {
      type: 'webhook_processing',
      payload,
      shop,
      topic: topic || '',
    }, {
      priority: getWebhookPriority(topic),
    })

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook processing error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

async function getStoreIdByDomain(domain: string): Promise<string> {
  const store = await prisma.store.findUnique({
    where: { shopDomain: domain },
    select: { id: true },
  })
  
  if (!store) {
    throw new Error(`Store not found for domain: ${domain}`)
  }
  
  return store.id
}

function getWebhookPriority(topic: string | null): number {
  // Higher priority for real-time events
  switch (topic) {
    case 'orders/create':
    case 'orders/paid':
    case 'orders/cancelled':
      return 1 // Highest priority
    case 'products/create':
    case 'products/update':
    case 'customers/create':
      return 5 // Medium priority
    default:
      return 10 // Default priority
  }
}