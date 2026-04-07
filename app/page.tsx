import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-green-900/30 border border-green-800/50 text-green-400 text-xs font-mono px-3 py-1.5 rounded-full mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Dead man&apos;s switch monitoring for cron jobs
        </div>

        <h1 className="text-5xl font-bold text-white leading-tight mb-6">
          Know when your cron jobs
          <br />
          <span className="text-green-400">silently fail</span>
        </h1>

        <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
          Your cron jobs ping a URL when they run. If they miss their window,
          you get alerted instantly. Simple, reliable, $7/mo.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link
            href="/dashboard/new"
            className="bg-green-500 hover:bg-green-400 text-gray-950 font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            Create your first check
          </Link>
          <Link
            href="/pricing"
            className="text-gray-400 hover:text-white px-6 py-3 transition-colors"
          >
            See pricing →
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-center text-gray-500 text-sm font-mono uppercase tracking-widest mb-12">
          How it works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <div className="w-8 h-8 rounded-lg bg-green-900/50 text-green-400 flex items-center justify-center font-mono font-bold text-sm mb-4">
              1
            </div>
            <h3 className="font-semibold text-white mb-2">Create a check</h3>
            <p className="text-gray-400 text-sm">
              Tell CronPulse your job&apos;s expected interval — every hour, every day,
              whatever it is. Give it a grace period for slow runs.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <div className="w-8 h-8 rounded-lg bg-green-900/50 text-green-400 flex items-center justify-center font-mono font-bold text-sm mb-4">
              2
            </div>
            <h3 className="font-semibold text-white mb-2">Ping the URL</h3>
            <p className="text-gray-400 text-sm">
              Add one line to your cron job — a simple HTTP request to your
              unique ping URL. Works with curl, wget, or any HTTP client.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
            <div className="w-8 h-8 rounded-lg bg-green-900/50 text-green-400 flex items-center justify-center font-mono font-bold text-sm mb-4">
              3
            </div>
            <h3 className="font-semibold text-white mb-2">Get alerted</h3>
            <p className="text-gray-400 text-sm">
              Miss a ping? CronPulse sends you an email alert. No more discovering
              failures hours later when the damage is already done.
            </p>
          </div>
        </div>
      </section>

      {/* Code example */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <p className="text-gray-500 text-xs font-mono mb-3">
            # Add to your crontab or CI script
          </p>
          <pre className="text-green-400 font-mono text-sm overflow-x-auto">
            <code>{`0 * * * * /your/job.sh && curl -s https://cronpulse.app/api/ping/your-check-slug`}</code>
          </pre>
        </div>
      </section>

      {/* Feature highlights */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Status badges', desc: 'Embed live status in your README' },
            { label: 'UUID or slug', desc: 'Ping by name or unique ID' },
            { label: 'Grace periods', desc: 'Avoid false alarms on slow runs' },
            { label: 'Ping history', desc: 'See every check-in at a glance' },
          ].map((f) => (
            <div key={f.label} className="bg-gray-900 border border-gray-800 rounded-lg p-4">
              <p className="text-white text-sm font-medium mb-1">{f.label}</p>
              <p className="text-gray-500 text-xs">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* vs competitors */}
      <section className="max-w-2xl mx-auto px-6 pb-24 text-center">
        <p className="text-gray-600 text-sm">
          Cronitor starts at $20/mo. Healthchecks.io limits checks on free tier.
          <br />
          CronPulse: <span className="text-white">$7/mo Starter, $19/mo Pro.</span> That&apos;s it.
        </p>
      </section>
    </div>
  )
}
