import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient, isSupabaseConfigured } from '@/lib/supabase'

export async function POST(
  request: NextRequest,
  { params }: { params: { checkId: string } }
) {
  const { checkId } = params

  if (!checkId) {
    return NextResponse.json({ error: 'checkId is required' }, { status: 400 })
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error: 'Supabase not configured',
        message:
          'Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.',
      },
      { status: 503 }
    )
  }

  try {
    const supabase = createServerSupabaseClient()

    // Look up check by id (UUID) or slug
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

    const { data: check, error: checkError } = await query.single()

    if (checkError || !check) {
      return NextResponse.json(
        { error: 'Check not found', checkId },
        { status: 404 }
      )
    }

    // Get source IP and user agent
    const sourceIp =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      null
    const userAgent = request.headers.get('user-agent') || null

    // Insert ping record
    const { error: pingError } = await supabase.from('pings').insert({
      check_id: check.id,
      pinged_at: new Date().toISOString(),
      source_ip: sourceIp,
      user_agent: userAgent,
    })

    if (pingError) {
      console.error('Failed to insert ping:', pingError)
      return NextResponse.json(
        { error: 'Failed to record ping', details: pingError.message },
        { status: 500 }
      )
    }

    // Update check: set last_ping_at and status to healthy
    const { error: updateError } = await supabase
      .from('checks')
      .update({
        last_ping_at: new Date().toISOString(),
        status: 'healthy',
      })
      .eq('id', check.id)

    if (updateError) {
      console.error('Failed to update check status:', updateError)
    }

    return NextResponse.json(
      {
        ok: true,
        check_id: check.id,
        check_name: check.name,
        pinged_at: new Date().toISOString(),
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Ping endpoint error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

// Allow GET for easy testing via browser
export async function GET(
  request: NextRequest,
  { params }: { params: { checkId: string } }
) {
  return POST(request, { params })
}
