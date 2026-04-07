import type { Metadata } from 'next'
import { JetBrains_Mono, Inter } from 'next/font/google'
import Link from 'next/link'
import './globals.css'

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "CronPulse — Know when your cron jobs silently fail",
  description:
    "Dead man's switch monitoring for cron jobs and scheduled tasks. Get alerted instantly when your automated jobs stop running.",
  keywords: ["cron monitoring", "dead man switch", "job monitoring", "cron alerts"],
  openGraph: {
    title: "CronPulse — Cron Job Monitoring",
    description: "Know when your cron jobs silently fail.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-gray-950 text-gray-100 antialiased font-sans">
        <nav className="border-b border-gray-800/60 px-6 py-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <Link href="/" className="text-white font-semibold tracking-tight">
              CronPulse
            </Link>
            <div className="flex items-center gap-6 text-sm">
              <Link href="/dashboard" className="text-gray-400 hover:text-white transition-colors">
                Dashboard
              </Link>
              <Link href="/pricing" className="text-gray-400 hover:text-white transition-colors">
                Pricing
              </Link>
              <Link
                href="/dashboard/new"
                className="bg-green-600 hover:bg-green-500 text-white px-4 py-1.5 rounded-lg text-xs font-medium transition-colors"
              >
                New check
              </Link>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
