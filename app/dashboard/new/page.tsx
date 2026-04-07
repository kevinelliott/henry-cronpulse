'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

const INTERVAL_OPTIONS = [
  { label: '1 minute', value: 60 },
  { label: '5 minutes', value: 300 },
  { label: '15 minutes', value: 900 },
  { label: '30 minutes', value: 1800 },
  { label: '1 hour', value: 3600 },
  { label: '6 hours', value: 21600 },
  { label: '12 hours', value: 43200 },
  { label: '1 day', value: 86400 },
  { label: '1 week', value: 604800 },
]

const GRACE_OPTIONS = [
  { label: '1 minute', value: 60 },
  { label: '5 minutes', value: 300 },
  { label: '15 minutes', value: 900 },
  { label: '30 minutes', value: 1800 },
  { label: '1 hour', value: 3600 },
]

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function NewCheckPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugEdited, setSlugEdited] = useState(false)
  const [interval, setInterval] = useState(3600)
  const [grace, setGrace] = useState(300)
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleNameChange(v: string) {
    setName(v)
    if (!slugEdited) {
      setSlug(slugify(v))
    }
  }

  function handleSlugChange(v: string) {
    setSlug(v.toLowerCase().replace(/[^a-z0-9-]/g, ''))
    setSlugEdited(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const res = await fetch('/api/checks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          slug,
          expected_interval_seconds: interval,
          grace_seconds: grace,
          notify_email: email || null,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Failed to create check')
        setSubmitting(false)
        return
      }

      router.push(`/dashboard/${data.check.id}`)
    } catch {
      setError('Failed to create check')
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <div className="mb-6">
        <Link href="/dashboard" className="text-gray-600 hover:text-gray-400 text-sm transition-colors">
          ← Checks
        </Link>
      </div>

      <h1 className="text-2xl font-bold text-white mb-8">New check</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-red-900/20 border border-red-800/50 text-red-400 text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => handleNameChange(e.target.value)}
            placeholder="Nightly backup job"
            required
            className="w-full bg-gray-900 border border-gray-700 focus:border-green-500 rounded-lg px-4 py-3 text-white placeholder-gray-600 outline-none transition-colors"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Slug <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => handleSlugChange(e.target.value)}
            placeholder="nightly-backup-job"
            required
            className="w-full bg-gray-900 border border-gray-700 focus:border-green-500 rounded-lg px-4 py-3 text-white placeholder-gray-600 font-mono outline-none transition-colors"
          />
          <p className="text-gray-600 text-xs mt-1.5">
            Used in your ping URL. Lowercase letters, numbers, and hyphens only.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Expected interval
            </label>
            <select
              value={interval}
              onChange={(e) => setInterval(Number(e.target.value))}
              className="w-full bg-gray-900 border border-gray-700 focus:border-green-500 rounded-lg px-4 py-3 text-white outline-none transition-colors"
            >
              {INTERVAL_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Grace period
            </label>
            <select
              value={grace}
              onChange={(e) => setGrace(Number(e.target.value))}
              className="w-full bg-gray-900 border border-gray-700 focus:border-green-500 rounded-lg px-4 py-3 text-white outline-none transition-colors"
            >
              {GRACE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Alert email <span className="text-gray-600">(optional)</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full bg-gray-900 border border-gray-700 focus:border-green-500 rounded-lg px-4 py-3 text-white placeholder-gray-600 outline-none transition-colors"
          />
        </div>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={submitting || !name || !slug}
            className="bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium px-6 py-3 rounded-lg transition-colors"
          >
            {submitting ? 'Creating…' : 'Create check'}
          </button>
          <Link href="/dashboard" className="text-gray-500 hover:text-gray-300 text-sm transition-colors">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
