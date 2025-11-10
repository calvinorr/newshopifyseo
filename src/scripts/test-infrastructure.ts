#!/usr/bin/env ts-node
import { prisma } from '../lib/database'
import { redis } from '../lib/redis'
import { PipelineMonitor } from '../lib/data-pipeline'

async function testInfrastructure() {
  console.log('🔍 Testing Phase 2A Infrastructure...\n')

  try {
    // Test database connectivity
    console.log('1. Testing database connectivity...')
    const storeCount = await prisma.store.count()
    console.log(`✅ Database connected. Current stores: ${storeCount}`)

    // Create test store
    console.log('\n2. Creating test store...')
    const testStore = await prisma.store.create({
      data: {
        shopDomain: 'test-store.myshopify.com',
        accessToken: 'test-token-123',
        name: 'Test Store',
        email: 'test@example.com',
        plan: 'basic',
        timezone: 'UTC',
        currency: 'USD',
      },
    })
    console.log(`✅ Test store created: ${testStore.id}`)

    // Test Redis connectivity
    console.log('\n3. Testing Redis connectivity...')
    await redis.set('test:key', 'test-value', 'EX', 60)
    const testValue = await redis.get('test:key')
    console.log(`✅ Redis connected. Test value: ${testValue}`)

    // Test pipeline monitoring
    console.log('\n4. Testing pipeline monitoring...')
    const healthMetrics = await PipelineMonitor.getHealthMetrics()
    console.log('✅ Pipeline health:', JSON.stringify(healthMetrics, null, 2))

    // Test product performance schema
    console.log('\n5. Testing product performance tracking...')
    const testProduct = await prisma.product.create({
      data: {
        id: 'test-product-123',
        storeId: testStore.id,
        name: 'Test Product',
        handle: 'test-product',
        status: 'active',
        price: 29.99,
        vendor: 'Test Vendor',
        productType: 'Test Type',
        tags: ['test', 'demo'],
      },
    })
    console.log(`✅ Test product created: ${testProduct.id}`)

    // Test event tracking
    console.log('\n6. Testing event tracking...')
    const testEvent = await prisma.event.create({
      data: {
        storeId: testStore.id,
        productId: testProduct.id,
        eventType: 'page_view',
        eventData: {
          url: '/products/test-product',
          userAgent: 'test-agent',
        },
        source: 'test',
      },
    })
    console.log(`✅ Test event created: ${testEvent.id}`)

    // Test customer touchpoint
    console.log('\n7. Testing customer touchpoint tracking...')
    const testTouchpoint = await prisma.customerTouchpoint.create({
      data: {
        storeId: testStore.id,
        sessionId: 'test-session-123',
        touchpointType: 'page_view',
        touchpointData: {
          product: testProduct.id,
          price: 29.99,
        },
        utmSource: 'google',
        utmMedium: 'organic',
      },
    })
    console.log(`✅ Test touchpoint created: ${testTouchpoint.id}`)

    // Cleanup test data
    console.log('\n8. Cleaning up test data...')
    await prisma.customerTouchpoint.delete({ where: { id: testTouchpoint.id } })
    await prisma.event.delete({ where: { id: testEvent.id } })
    await prisma.product.delete({ where: { id: testProduct.id } })
    await prisma.store.delete({ where: { id: testStore.id } })
    await redis.del('test:key')
    console.log('✅ Test data cleaned up')

    console.log('\n🎉 All infrastructure tests passed!')
    console.log('\n📊 Phase 2A Foundation Status:')
    console.log('✅ PostgreSQL database operational')
    console.log('✅ Redis caching operational')
    console.log('✅ Prisma ORM operational')
    console.log('✅ Data pipeline monitoring operational')
    console.log('✅ Enhanced schemas operational')
    console.log('\n🚀 Ready for Phase 2B implementation!')

  } catch (error) {
    console.error('❌ Infrastructure test failed:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
    await redis.quit()
  }
}

testInfrastructure()