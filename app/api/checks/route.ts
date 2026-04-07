import { NextRequest, NextResponse } from 'next/server'
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
  computeCheckStatus,
  Check,
} from '@/lib/supabase'

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error: 'Supabase not configured',
        message:
          'Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.',
        checks: [],
      },
      { status: 200 }
    )
  }

  try {
    const supabase = createServerSupabaseClient()

    const { data: checks, error } = await supabase
      .from('checks')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Failed to fetch checks:', error)
      return NextResponse.json(
        { error: 'Failed to fetch checks', details: error.message },
        { status: 500 }
      )
    }

    // Compute status for each check
    const checksWithStatus = (checks || []).map((check: Check) =>
      computeCheckStatus(check)
    )

    // Get ping counts for each check
    if (checksWithStatus.length > 0) {
      const checkIds = checksWithStatus.map((c) => c.id)
      const { data: pingCounts } = await supabase
        .from('pings')
        .select('check_id')
        .in('check_id', checkIds)

      if (pingCounts) {
        const countMap: Record<string, number> = {}
        pingCounts.forEach((p: { check_id: string }) => {
          countMap[p.check_id] = (countMap[p.check_id] || 0) + 1
        })
        checksWithStatus.forEach((check) => {
          check.ping_count = countMap[check.id] || 0
        })
      }
    }

    return NextResponse.json({ checks: checksWithStatus })
  } catch (error) {
    console.error('Checks endpoint error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
        checks: [],
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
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
    const body = await request.json()
    const { name, slug, expected_interval_seconds, grace_seconds, notify_email } = body

    if (!name || !slug) {
      return NextResponse.json(
        { error: 'name and slug are required' },
        { status: 400 }
      )
    }

    // Validate slug format
    if (!/^[a-z0-9-]+$/.test(slug)) {
      return NextResponse.json(
        { error: 'slug must only contain lowercase letters, numbers, and hyphens' },
        { status: 400 }
      )
    }

    const supabase = createServerSupabaseClient()

    const { data: check, error } = await supabase
      .from('checks')
      .insert({
        name,
        slug,
        expected_interval_seconds: expected_interval_seconds || 3600,
        grace_seconds: grace_seconds || 300,
        notify_email: notify_email || null,
        status: 'new',
      })
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { error: 'A check with this slug already exists' },
          { status: 409 }
        )
      }
      console.error('Failed to create check:', error)
      return NextResponse.json(
        { error: 'Failed to create check', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ check }, { status: 201 })
  } catch (error) {
    console.error('Create check error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
