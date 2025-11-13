import { NextRequest, NextResponse } from 'next/server'
import { getTrafficQualityScores, updateRealTimeQualityScores } from '@/lib/traffic-quality'

// AC-2B-5: API endpoint for dashboard display of quality scores
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')

    if (!storeId) {
      return NextResponse.json({ error: 'storeId is required' }, { status: 400 })
    }

    // Get quality scores for dashboard
    const qualityScores = await getTrafficQualityScores(storeId)

    // Calculate summary metrics
    const summary = {
      totalSources: qualityScores.length,
      averageScore: qualityScores.length > 0 
        ? Math.round(qualityScores.reduce((sum: any, score: any) => sum + score.score, 0) / qualityScores.length)
        : 0,
      topPerformer: qualityScores[0] || null,
      needsAttention: qualityScores.filter((score: any) => score.score < 40).length,
      improving: qualityScores.filter((score: any) => score.trend === 'improving').length,
      declining: qualityScores.filter((score: any) => score.trend === 'declining').length,
    }

    return NextResponse.json({
      scores: qualityScores,
      summary,
      lastUpdated: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Traffic quality API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// AC-2B-4: Trigger real-time quality score updates
export async function POST(request: NextRequest) {
  try {
    const { storeId } = await request.json()

    if (!storeId) {
      return NextResponse.json({ error: 'storeId is required' }, { status: 400 })
    }

    // Trigger real-time update
    await updateRealTimeQualityScores(storeId)

    return NextResponse.json({ success: true, message: 'Quality scores updated' })
  } catch (error) {
    console.error('Quality score update error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}