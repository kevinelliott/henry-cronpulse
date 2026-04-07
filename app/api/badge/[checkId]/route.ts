import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, isSupabaseConfigured, computeCheckStatus } from '@/lib/supabase'

function generateBadgeSVG(
  label: string,
  status: string,
  color: string
): string {
  const labelWidth = label.length * 7 + 10
  const statusWidth = status.length * 7 + 10
  const totalWidth = labelWidth + statusWidth

  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${totalWidth}" height="20" role="img" aria-label="${label}: ${status}">
  <title>${label}: ${status}</title>
  <linearGradient id="s" x2="0" y2="100%">
    <stop offset="0" stop-color="#bbb" stop-opacity=".1"/>
    <stop offset="1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="r">
    <rect width="${totalWidth}" height="20" rx="3" fill="#fff"/>
  </clipPath>
  <g clip-path="url(#r)">
    <rect width="${labelWidth}" height="20" fill="#555"/>
    <rect x="${labelWidth}" width="${statusWidth}" height="20" fill="${color}"/>
    <rect width="${totalWidth}" height="20" fill="url(#s)"/>
  </g>
  <g fill="#fff" text-anchor="middle" font-family="DejaVu Sans,Verdana,Geneva,sans-serif" font-size="110">
    <text x="${(labelWidth / 2) * 10 + 10}" y="150" fill="#010101" fill-opacity=".3" transform="scale(.1)" textLength="${(labelWidth - 10) * 10}" lengthAdjust="spacing">${label}</text>
    <text x="${(labelWidth / 2) * 10 + 10}" y="140" transform="scale(.1)" textLength="${(labelWidth - 10) * 10}" lengthAdjust="spacing">${label}</text>
    <text x="${(labelWidth + statusWidth / 2) * 10 + 10}" y="150" fill="#010101" fill-opacity=".3" transform="scale(.1)" textLength="${(statusWidth - 10) * 10}" lengthAdjust="spacing">${status}</text>
    <text x="${(labelWidth + statusWidth / 2) * 10 + 10}" y="140" transform="scale(.1)" textLength="${(statusWidth - 10) * 10}" lengthAdjust="spacing">${status}</text>
  </g>
</svg>`
}

export async function GET(
  request: NextRequest,
  { params }: { params: { checkId: string } }
) {
  const { checkId } = params

  // Default to unknown badge if Supabase not configured
  if (!isSupabaseConfigured()) {
    const svg = generateBadgeSVG('cronpulse', 'unknown', '#9f9f9f')
    return new NextResponse(svg, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    })
  }

  try {
    const supabase = createServerSupabaseClient()

    const isUUID =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        checkId
      )

    let query = supabase.from('checks').select('*')
    if (isUUID) {
      query = query.eq('id', checkId)
    } else {
      query = query.eq('slug', checkId)
    }

    const { data: check, error } = await query.single()

    if (error || !check) {
      const svg = generateBadgeSVG('cronpulse', 'not found', '#9f9f9f')
      return new NextResponse(svg, {
        headers: {
          'Content-Type': 'image/svg+xml',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        },
      })
    }

    const checkWithStatus = computeCheckStatus(check)
    const status = checkWithStatus.computed_status

    let badgeStatus: string
    let color: string

    switch (status) {
      case 'healthy':
        badgeStatus = 'passing'
        color = '#4ade80' // green
        break
      case 'late':
        badgeStatus = 'late'
        color = '#f59e0b' // amber
        break
      case 'down':
        badgeStatus = 'failing'
        color = '#ef4444' // red
        break
      default:
        badgeStatus = 'pending'
        color = '#6b7280' // gray
    }

    const svg = generateBadgeSVG('cronpulse', badgeStatus, color)

    return new NextResponse(svg, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
    })
  } catch (error) {
    console.error('Badge endpoint error:', error)
    const svg = generateBadgeSVG('cronpulse', 'error', '#9f9f9f')
    return new NextResponse(svg, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    })
  }
}
