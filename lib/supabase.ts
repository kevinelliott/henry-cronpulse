import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Database types
export interface Check {
  id: string
  name: string
  slug: string
  expected_interval_seconds: number
  grace_seconds: number
  notify_email: string | null
  status: string
  last_ping_at: string | null
  created_at: string
}

export interface Ping {
  id: string
  check_id: string
  pinged_at: string
  source_ip: string | null
  user_agent: string | null
}

export interface CheckWithStatus extends Check {
  computed_status: 'new' | 'healthy' | 'late' | 'down'
  seconds_since_ping: number | null
  ping_count?: number
}

// Compute the status of a check based on last ping time
export function computeCheckStatus(check: Check): CheckWithStatus {
  if (!check.last_ping_at) {
    return {
      ...check,
      computed_status: 'new',
      seconds_since_ping: null,
    }
  }

  const now = Date.now()
  const lastPing = new Date(check.last_ping_at).getTime()
  const secondsSincePing = Math.floor((now - lastPing) / 1000)
  const totalAllowed = check.expected_interval_seconds + check.grace_seconds

  let computed_status: 'new' | 'healthy' | 'late' | 'down'
  if (secondsSincePing > totalAllowed) {
    computed_status = 'down'
  } else if (secondsSincePing > check.expected_interval_seconds) {
    computed_status = 'late'
  } else {
    computed_status = 'healthy'
  }

  return {
    ...check,
    computed_status,
    seconds_since_ping: secondsSincePing,
  }
}

// Format seconds into human-readable string
export function formatInterval(seconds: number): string {
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`
  return `${Math.floor(seconds / 86400)}d`
}

// Format relative time
export function formatRelativeTime(date: string | null): string {
  if (!date) return 'Never'
  const now = Date.now()
  const then = new Date(date).getTime()
  const seconds = Math.floor((now - then) / 1000)

  if (seconds < 60) return `${seconds}s ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}

// Create a server-side Supabase client (uses service role key)
export function createServerSupabaseClient() {
  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error(
      'Missing Supabase environment variables. Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your .env.local file.'
    )
  }
  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

// Check if Supabase is configured
export function isSupabaseConfigured(): boolean {
  return !!(
    supabaseUrl &&
    supabaseServiceKey &&
    supabaseUrl !== 'https://your-project-id.supabase.co' &&
    supabaseServiceKey !== 'your-service-role-key-here'
  )
}
