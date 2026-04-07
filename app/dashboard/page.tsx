'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { CheckWithStatus, formatInterval, formatRelativeTime } from '@/lib/supabase'

function StatusDot({ status }: { status: CheckWithStatus['computed_status'] }) {
  return <span className={`status-dot-${status} inline-block`} />
}

function StatusBadge({ status }: { status: CheckWithStatus['computed_status'] }) {
  const styles: Record<string, string> = {
    healthy: 'bg-green-900/40 text-green-400 border-green-800/50',
    late: 'bg-amber-900/40 text-amber-400 border-amber-800/50',
    down: 'bg-red-900/40 text-red-400 border-red-800/50',
    new: 'bg-gray-800 text-gray-400 border-gray-700',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-xs font-medium ${styles[status]}`}>
      <StatusDot status={status} />
      {status}
    </span>
  )
}

export default function DashboardPage() {
  const [checks, setChecks] = useState<CheckWithStatus[]>([])
  const [loading, setLoading] = useState(true)
  const [configError, setConfigError] = useState(false)

  useEffect(() => {
    fetch('/api/checks')
      .then((r) => r.json())
      .then((data) => {
        if (data.error === 'Supabase not configured') {
          setConfigError(true)
        } else {
          setChecks(data.checks || [])
        }
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Checks</h1>
          <p className="text-gray-500 text-sm mt-1">Your monitored cron jobs</p>
        </div>
        <Link
          href="/dashboard/new"
          className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          + New check
        </Link>
      </div>

      {configError && (
        <div className="bg-amber-900/20 border border-amber-800/50 rounded-xl p-5 mb-6">
          <p className="text-amber-400 font-medium text-sm mb-1">Supabase not configured</p>
          <p className="text-amber-300/70 text-xs">
            Set <code className="font-mono bg-amber-900/30 px-1 rounded">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
            <code className="font-mono bg-amber-900/30 px-1 rounded">SUPABASE_SERVICE_ROLE_KEY</code> in your
            environment to connect a database.
          </p>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-900 border border-gray-800 rounded-xl h-20 animate-pulse" />
          ))}
        </div>
      ) : checks.length === 0 && !configError ? (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-12 text-center">
          <p className="text-gray-400 mb-4">No checks yet</p>
          <Link
            href="/dashboard/new"
            className="text-green-400 hover:text-green-300 text-sm transition-colors"
          >
            Create your first check →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {checks.map((check) => (
            <Link
              key={check.id}
              href={`/dashboard/${check.id}`}
              className="block bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl p-5 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <StatusBadge status={check.computed_status} />
                  <div>
                    <p className="text-white font-medium group-hover:text-green-400 transition-colors">
                      {check.name}
                    </p>
                    <p className="text-gray-500 text-xs font-mono mt-0.5">{check.slug}</p>
                  </div>
                </div>
                <div className="text-right text-sm">
                  <p className="text-gray-400">
                    Every <span className="text-white">{formatInterval(check.expected_interval_seconds)}</span>
                  </p>
                  <p className="text-gray-600 text-xs mt-0.5">
                    Last ping: {formatRelativeTime(check.last_ping_at)}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
