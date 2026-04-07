import { NextRequest, NextResponse } from 'next/server'
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
  computeCheckStatus,
} from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Supabase not configured', check: null, pings: [] },
      { status: 200 }
    )
  }

  try {
    const supabase = createServerSupabaseClient()

    const { data: check, error: checkError } = await supabase
      .from('checks')
      .select('*')
      .eq('id', id)
      .single()

    if (checkError || !check) {
      return NextResponse.json({ error: 'Check not found' }, { status: 404 })
    }

    // Get last 100 pings
    const { data: pings, error: pingsError } = await supabase
      .from('pings')
      .select('*')
      .eq('check_id', id)
      .order('pinged_at', { ascending: false })
      .limit(100)

    if (pingsError) {
      console.error('Failed to fetch pings:', pingsError)
    }

    const checkWithStatus = computeCheckStatus(check)

    return NextResponse.json({
      check: checkWithStatus,
      pings: pings || [],
    })
  } catch (error) {
    console.error('Check detail error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 503 })
  }

  try {
    const supabase = createServerSupabaseClient()

    const { error } = await supabase.from('checks').delete().eq('id', id)

    if (error) {
      return NextResponse.json(
        { error: 'Failed to delete check', details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
