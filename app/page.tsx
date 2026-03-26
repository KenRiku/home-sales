import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  ArrowRight,
  TrendingUp,
  FileText,
  Megaphone,
  CheckCircle,
  DollarSign,
  Clock,
  Shield,
} from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-cream-50 font-body">
      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-forest-900 text-cream-50 min-h-[92vh] flex flex-col justify-center">
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #f9f6ef 1px, transparent 1px), linear-gradient(to bottom, #f9f6ef 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
        {/* Radial glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(77,122,77,0.35),transparent)] pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 py-24 text-center">
          <div className="inline-flex items-center gap-2 bg-forest-800/60 border border-forest-600/40 text-yellow-400 text-xs font-medium tracking-widest uppercase px-4 py-2 rounded-full mb-10">
            <span className="h-1.5 w-1.5 rounded-full bg-yellow-400 animate-pulse" />
            AI-Powered FSBO Platform
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-semibold leading-tight mb-6 text-balance">
            Sell your home.{' '}
            <em className="text-yellow-400 font-semibold">Skip the agent.</em>
          </h1>

          <p className="text-cream-200 text-xl md:text-2xl max-w-2xl mx-auto mb-4 text-balance leading-relaxed">
            The average agent commission is{' '}
            <span className="text-yellow-400 font-semibold">$15,000–$25,000</span>. OpenClose puts
            that money back in your pocket with AI-powered pricing, marketing, and legal docs.
          </p>

          <p className="text-forest-300 text-base mb-12">No agent. No commission. No compromise.</p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/signup">
              <Button
                size="lg"
                className="bg-yellow-400 hover:bg-yellow-500 text-forest-900 border-yellow-500 font-semibold shadow-lg shadow-yellow-400/20 px-8"
              >
                Get Started Free <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="#how-it-works">
              <Button
                size="lg"
                variant="ghost"
                className="text-cream-100 hover:bg-forest-800/60 hover:text-white border border-forest-600/50"
              >
                See How It Works
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-3 gap-6 max-w-xl mx-auto">
            {[
              { value: '$22K', label: 'Avg. commission saved' },
              { value: '3', label: 'Steps to list' },
              { value: '5', label: 'States supported' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="font-display text-4xl font-semibold text-yellow-400">{stat.value}</div>
                <div className="text-forest-300 text-sm mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-cream-50 to-transparent pointer-events-none" />
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" className="bg-cream-50 py-28 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-forest-500 text-sm font-medium tracking-widest uppercase mb-3">
              Simple Process
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-semibold text-forest-900 mb-4">
              How it works
            </h2>
            <p className="text-forest-600 text-lg max-w-xl mx-auto">
              Three AI-driven steps from listing to closing. No experience required.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: TrendingUp,
                title: 'AI Pricing',
                description:
                  'Our AI analyzes comparable sales and local market trends to recommend a competitive price range with confidence scoring.',
              },
              {
                step: '02',
                icon: Megaphone,
                title: 'AI Marketing',
                description:
                  'Get a polished listing description, Instagram captions, Facebook posts, and buyer email templates — generated in seconds.',
              },
              {
                step: '03',
                icon: FileText,
                title: 'AI Legal',
                description:
                  'State-specific purchase agreement templates and disclosure checklists with attorney flags for items that need professional review.',
              },
            ].map(({ step, icon: Icon, title, description }) => (
              <div
                key={step}
                className="relative bg-white rounded-2xl border border-cream-200 p-8 shadow-sm hover:shadow-md transition-shadow duration-300"
              >
                <div className="font-display text-6xl font-bold text-cream-200 absolute top-6 right-8 leading-none select-none">
                  {step}
                </div>
                <div className="h-12 w-12 rounded-xl bg-forest-800 flex items-center justify-center mb-5">
                  <Icon className="h-6 w-6 text-yellow-400" />
                </div>
                <h3 className="font-display text-xl font-semibold text-forest-900 mb-3">{title}</h3>
                <p className="text-forest-600 text-sm leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why OpenClose ── */}
      <section className="bg-forest-900 py-28 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-yellow-400 text-sm font-medium tracking-widest uppercase mb-3">
              The OpenClose Advantage
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-semibold text-cream-50 mb-4">
              Why OpenClose
            </h2>
            <p className="text-forest-300 text-lg max-w-xl mx-auto">
              Everything you need to sell confidently — without the 5–6% commission cut.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-16 items-center mb-8">
            {/* Checklist */}
            <ul className="space-y-4">
              {[
                'AI-powered comparable sales analysis',
                'Professional listing copy written in minutes',
                'Social media content for every platform',
                'State-specific legal document templates',
                'Attorney flag review for risky clauses',
                'Step-by-step guidance from list to close',
                'Flat fee — no percentage of sale price',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-cream-100">
                  <CheckCircle className="h-5 w-5 text-yellow-400 mt-0.5 shrink-0" />
                  <span className="text-sm">{item}</span>
                </li>
              ))}
            </ul>

            {/* Feature cards */}
            <div className="space-y-4">
              {[
                {
                  icon: DollarSign,
                  title: 'Keep the Commission',
                  body: "A $500K home sale typically costs $25,000–$30,000 in agent fees. OpenClose charges a single flat fee of $999.",
                },
                {
                  icon: Clock,
                  title: 'Move at Your Speed',
                  body: "Generate pricing analysis, marketing copy, and legal docs on your schedule — not your agent's calendar.",
                },
                {
                  icon: Shield,
                  title: 'Legally Informed',
                  body: 'Our AI flags potential legal issues and highlights state-specific disclosure requirements so you know when to call an attorney.',
                },
              ].map(({ icon: Icon, title, body }) => (
                <div
                  key={title}
                  className="bg-forest-800/60 border border-forest-700/50 rounded-xl p-5 flex gap-4"
                >
                  <div className="h-10 w-10 rounded-lg bg-forest-700 flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5 text-yellow-400" />
                  </div>
                  <div>
                    <h4 className="font-display text-base font-semibold text-cream-100 mb-1">{title}</h4>
                    <p className="text-forest-300 text-sm leading-relaxed">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section className="bg-cream-100 py-28 px-6">
        <div className="max-w-lg mx-auto text-center">
          <p className="text-forest-500 text-sm font-medium tracking-widest uppercase mb-3">Pricing</p>
          <h2 className="font-display text-4xl md:text-5xl font-semibold text-forest-900 mb-4">
            One flat fee. Everything included.
          </h2>
          <p className="text-forest-600 text-lg mb-12">
            No hidden fees, no percentage of sale, no surprises.
          </p>

          <div className="bg-white rounded-2xl border border-cream-200 shadow-md overflow-hidden">
            <div className="bg-forest-900 py-10 px-8">
              <p className="text-forest-300 text-sm font-medium tracking-widest uppercase mb-2">
                Full Platform Access
              </p>
              <div className="font-display text-6xl font-bold text-cream-50">$999</div>
              <p className="text-yellow-400 text-sm mt-1">one-time fee</p>
            </div>

            <div className="p-8">
              <ul className="space-y-3 text-left mb-8">
                {[
                  'AI comparable sales pricing analysis',
                  'Customizable speed/value preference slider',
                  'Full listing description + social media copy',
                  'Buyer email outreach templates',
                  'State-specific purchase agreement',
                  'Disclosure checklist by category',
                  'Attorney flag review',
                  'Unlimited regenerations',
                  'Supported in CA, TX, FL, CO, NC',
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-3 text-forest-700 text-sm">
                    <CheckCircle className="h-4 w-4 text-forest-600 mt-0.5 shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Link href="/signup">
                <Button
                  size="lg"
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-forest-900 border-yellow-500 font-semibold"
                >
                  Get Started Free <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <p className="text-forest-400 text-xs text-center mt-3">
                Create your account free — pay when you&apos;re ready to generate documents.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-forest-900 text-forest-400 py-12 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
            <div>
              <span className="font-display text-xl font-semibold text-cream-100">OpenClose</span>
              <p className="text-sm mt-1 text-forest-400">AI-powered FSBO for the modern homeowner.</p>
            </div>
            <nav className="flex gap-6 text-sm">
              <Link href="/signup" className="hover:text-cream-100 transition-colors">
                Sign Up
              </Link>
              <Link href="/login" className="hover:text-cream-100 transition-colors">
                Login
              </Link>
              <Link href="#how-it-works" className="hover:text-cream-100 transition-colors">
                How It Works
              </Link>
            </nav>
          </div>
          <div className="border-t border-forest-800 pt-8">
            <p className="text-xs text-forest-500 leading-relaxed max-w-3xl">
              <strong className="text-forest-400">DISCLAIMER:</strong> OpenClose provides AI-generated
              tools for informational and organizational purposes only. Pricing analyses use estimated
              comparable data and are not verified MLS listings. Legal document templates are not legal
              advice. Always consult a licensed real estate attorney before signing or presenting any
              legal documents. OpenClose is not a licensed real estate broker, agent, or attorney.
            </p>
            <p className="text-xs text-forest-600 mt-4">
              © {new Date().getFullYear()} OpenClose. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
