import Link from 'next/link'

const STARTER_FEATURES = [
  '10 checks',
  '1-minute check intervals',
  'Email alerts',
  'Status badges',
  'Ping history (30 days)',
  'API access',
]

const PRO_FEATURES = [
  'Unlimited checks',
  '30-second check intervals',
  'Email + webhook alerts',
  'Status badges',
  'Ping history (1 year)',
  'API access',
  'Priority support',
]

export default function PricingPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <div className="text-center mb-14">
        <h1 className="text-4xl font-bold text-white mb-4">Simple pricing</h1>
        <p className="text-gray-400 text-lg">
          No seats, no add-ons. Just one price per tier.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {/* Starter */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
          <div className="mb-6">
            <p className="text-gray-400 text-sm font-medium mb-3">Starter</p>
            <div className="flex items-end gap-1">
              <span className="text-4xl font-bold text-white">$7</span>
              <span className="text-gray-500 mb-1">/mo</span>
            </div>
          </div>
          <ul className="space-y-3 mb-8">
            {STARTER_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-sm text-gray-300">
                <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {f}
              </li>
            ))}
          </ul>
          <Link
            href="/dashboard/new"
            className="block text-center bg-gray-800 hover:bg-gray-700 text-white px-6 py-3 rounded-lg text-sm font-medium transition-colors"
          >
            Get started
          </Link>
        </div>

        {/* Pro */}
        <div className="bg-gray-900 border border-green-700/50 rounded-2xl p-8 relative">
          <div className="absolute top-4 right-4">
            <span className="bg-green-900/50 text-green-400 text-xs font-medium px-2.5 py-1 rounded-full border border-green-800/50">
              Most popular
            </span>
          </div>
          <div className="mb-6">
            <p className="text-gray-400 text-sm font-medium mb-3">Pro</p>
            <div className="flex items-end gap-1">
              <span className="text-4xl font-bold text-white">$19</span>
              <span className="text-gray-500 mb-1">/mo</span>
            </div>
          </div>
          <ul className="space-y-3 mb-8">
            {PRO_FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-sm text-gray-300">
                <svg className="w-4 h-4 text-green-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                {f}
              </li>
            ))}
          </ul>
          <Link
            href="/dashboard/new"
            className="block text-center bg-green-600 hover:bg-green-500 text-white px-6 py-3 rounded-lg text-sm font-medium transition-colors"
          >
            Get started
          </Link>
        </div>
      </div>

      {/* Comparison */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-12">
        <h2 className="text-white font-semibold mb-4">How we compare</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-500 text-xs uppercase tracking-wider">
                <th className="text-left pb-3 font-medium">Product</th>
                <th className="text-right pb-3 font-medium">Starting price</th>
                <th className="text-right pb-3 font-medium">Checks included</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              <tr>
                <td className="py-3 text-green-400 font-medium">CronPulse Starter</td>
                <td className="py-3 text-right text-white">$7/mo</td>
                <td className="py-3 text-right text-gray-300">10</td>
              </tr>
              <tr>
                <td className="py-3 text-green-400 font-medium">CronPulse Pro</td>
                <td className="py-3 text-right text-white">$19/mo</td>
                <td className="py-3 text-right text-gray-300">Unlimited</td>
              </tr>
              <tr>
                <td className="py-3 text-gray-400">Cronitor</td>
                <td className="py-3 text-right text-gray-400">$20/mo</td>
                <td className="py-3 text-right text-gray-500">5</td>
              </tr>
              <tr>
                <td className="py-3 text-gray-400">Healthchecks.io</td>
                <td className="py-3 text-right text-gray-400">$0 (limited)</td>
                <td className="py-3 text-right text-gray-500">20 (free)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-center">
        <Link
          href="/dashboard/new"
          className="bg-green-600 hover:bg-green-500 text-white font-semibold px-8 py-3 rounded-lg transition-colors inline-block"
        >
          Create your first check
        </Link>
        <p className="text-gray-600 text-sm mt-3">No credit card required to try</p>
      </div>
    </div>
  )
}
