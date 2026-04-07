'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { CheckWithStatus, Ping, formatInterval, formatRelativeTime } from '@/lib/supabase'

function StatusBadge({ status }: { status: CheckWithStatus['computed_status'] }) {
  const styles: Record<string, string> = {
    healthy: 'bg-green-900/40 text-green-400 border-green-800/50',
    late: 'bg-amber-900/40 text-amber-400 border-amber-800/50',
    down: 'bg-red-900/40 text-red-400 border-red-800/50',
    new: 'bg-gray-800 text-gray-400 border-gray-700',
  }
  const dots: Record<string, string> = {
    healthy: 'status-dot-healthy',
    late: 'status-dot-late',
    down: 'status-dot-down',
    new: 'status-dot-new',
  }
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm font-medium ${styles[status]}`}>
      <span className={`${dots[status]} inline-block`} />
      {status}
    </span>
  )
}

export default function CheckDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [check, setCheck] = useState<CheckWithStatus | null>(null)
  const [pings, setPings] = useState<Ping[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [copied, setCopied] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const pingUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/api/ping/${check?.slug ?? params.id}`
      : `/api/ping/${params.id}`

  useEffect(() => {
    fetch(`/api/checks/${params.id}`)
      .then((r) => {
        if (r.status === 404) {
          setNotFound(true)
          setLoading(false)
          return null
        }
        return r.json()
      })
      .then((data) => {
        if (!data) return
        setCheck(data.check)
        setPings(data.pings || [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [params.id])

  function copyPingUrl() {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}/api/ping/${check?.slug ?? params.id}`
        : `/api/ping/${params.id}`
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  async function deleteCheck() {
    if (!confirm(`Delete "${check?.name}"? This cannot be undone.`)) return
    setDeleting(true)
    await fetch(`/api/checks/${params.id}`, { method: 'DELETE' })
    router.push('/dashboard')
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-800 rounded w-48" />
          <div className="h-32 bg-gray-900 border border-gray-800 rounded-xl" />
        </div>
      </div>
    )
  }

  if (notFound || !check) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-10 text-center">
        <p className="text-gray-400 mb-4">Check not found</p>
        <Link href="/dashboard" className="text-green-400 hover:text-green-300 text-sm">
          ← Back to dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center gap-3 mb-2">
        <Link href="/dashboard" className="text-gray-600 hover:text-gray-400 text-sm transition-colors">
          ← Checks
        </Link>
      </div>

      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-white">{check.name}</h1>
            <StatusBadge status={check.computed_status} />
          </div>
          <p className="text-gray-500 text-sm font-mono">{check.slug}</p>
        </div>
        <button
          onClick={deleteCheck}
          disabled={deleting}
          className="text-red-500 hover:text-red-400 text-sm transition-colors disabled:opacity-50"
        >
          {deleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>

      {/* Ping URL — the star of the show */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-6">
        <p className="text-gray-500 text-xs font-mono uppercase tracking-widest mb-3">
          Ping URL
        </p>
        <div className="flex items-center gap-3">
          <code className="flex-1 text-green-400 font-mono text-sm bg-gray-950 px-4 py-3 rounded-lg border border-gray-800 overflow-x-auto whitespace-nowrap">
            {pingUrl}
          </code>
          <button
            onClick={copyPingUrl}
            className="bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-3 rounded-lg text-sm transition-colors whitespace-nowrap"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <p className="text-gray-600 text-xs mt-3">
          Call this URL at the end of your cron job. Use GET or POST.
        </p>
        <pre className="text-gray-500 font-mono text-xs mt-3 bg-gray-950 px-4 py-3 rounded-lg border border-gray-800 overflow-x-auto">
          <code>{`# Example crontab entry\n0 * * * * /your/job.sh && curl -s ${pingUrl}`}</code>
        </pre>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-gray-500 text-xs mb-1">Expected interval</p>
          <p className="text-white font-semibold">{formatInterval(check.expected_interval_seconds)}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-gray-500 text-xs mb-1">Grace period</p>
          <p className="text-white font-semibold">{formatInterval(check.grace_seconds)}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-gray-500 text-xs mb-1">Last ping</p>
          <p className="text-white font-semibold">{formatRelativeTime(check.last_ping_at)}</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
          <p className="text-gray-500 text-xs mb-1">Total pings</p>
          <p className="text-white font-semibold">{pings.length}</p>
        </div>
      </div>

      {/* Badge */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 mb-8">
        <p className="text-gray-500 text-xs font-mono uppercase tracking-widest mb-3">
          Status badge
        </p>
        <div className="flex items-center gap-4">
          <img
            src={`/api/badge/${check.id}`}
            alt={`${check.name} status`}
            className="h-5"
          />
          <code className="text-gray-500 font-mono text-xs bg-gray-950 px-3 py-2 rounded border border-gray-800">
            {`![${check.name}](${typeof window !== 'undefined' ? window.location.origin : ''}/api/badge/${check.id})`}
          </code>
        </div>
      </div>

      {/* Ping history */}
      <div>
        <h2 className="text-gray-400 text-sm font-medium mb-4">
          Recent pings {pings.length > 0 && <span className="text-gray-600">({pings.length})</span>}
        </h2>
        {pings.length === 0 ? (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center">
            <p className="text-gray-500 text-sm">No pings yet</p>
            <p className="text-gray-600 text-xs mt-1">
              Call the ping URL from your cron job to start recording check-ins
            </p>
          </div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-xl divide-y divide-gray-800">
            {pings.map((ping) => (
              <div key={ping.id} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-3">
                  <span className="status-dot-healthy inline-block" />
                  <span className="text-gray-300 text-sm">
                    {new Date(ping.pinged_at).toLocaleString()}
                  </span>
                </div>
                <span className="text-gray-600 text-xs font-mono">
                  {ping.source_ip ?? 'unknown'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
