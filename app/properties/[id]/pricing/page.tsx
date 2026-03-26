'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardBody } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import {
  TrendingUp,
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  TrendingDown,
  Calendar,
  Home,
  BarChart2,
} from 'lucide-react'

function formatPrice(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

interface Comparable {
  address: string
  soldPrice: number
  sqft: number
  bedrooms: number
  bathrooms: number
  daysOnMarket: number
  soldDate: string
  similarity: 'High' | 'Medium' | 'Low'
  notes?: string
}

interface ParsedAnalysis {
  recommendedPriceMin: number
  recommendedPriceMax: number
  adjustedPrice: number
  confidenceScore: number
  marketSummary: string
  pricingRationale: string
  speedNote: string
  comparables: Comparable[]
  valueDrivers: string[]
  riskFactors: string[]
}

interface AnalysisData {
  parsed: ParsedAnalysis
  speedPreference: number
}

function SimilarityBadge({ similarity }: { similarity: string }) {
  const colors: Record<string, string> = {
    High: 'bg-forest-100 text-forest-700',
    Medium: 'bg-yellow-100 text-yellow-700',
    Low: 'bg-cream-200 text-forest-500',
  }
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${colors[similarity] ?? colors.Low}`}>
      {similarity} match
    </span>
  )
}

export default function PricingPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { toast } = useToast()

  const [analysis, setAnalysis] = useState<AnalysisData | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [speed, setSpeed] = useState(50)

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Load existing analysis on mount
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/properties/${id}/pricing`)
        if (res.ok) {
          const data = await res.json()
          setAnalysis(data)
          setSpeed(data.speedPreference ?? 50)
        }
      } catch {
        // no existing analysis
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const generate = useCallback(async (speedPref: number) => {
    setGenerating(true)
    try {
      const res = await fetch(`/api/properties/${id}/pricing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ speedPreference: speedPref }),
      })
      if (!res.ok) {
        const err = await res.json()
        toast(err.error ?? 'Failed to generate analysis.', 'error')
        return
      }
      const data = await res.json()
      setAnalysis(data)
    } catch {
      toast('An unexpected error occurred.', 'error')
    } finally {
      setGenerating(false)
    }
  }, [id, toast])

  function handleSliderChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = Number(e.target.value)
    setSpeed(value)
    if (debounceTimer.current) clearTimeout(debounceTimer.current)
    debounceTimer.current = setTimeout(() => {
      generate(value)
    }, 800)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-50 flex items-center justify-center font-body">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-forest-700 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-forest-600 font-medium">Loading analysis…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream-50 font-body">
      {/* Header */}
      <div className="bg-forest-900 px-6 py-8">
        <div className="max-w-5xl mx-auto">
          <button
            onClick={() => router.push('/dashboard')}
            className="flex items-center gap-2 text-forest-300 hover:text-cream-100 text-sm mb-4 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </button>
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <div className="h-9 w-9 rounded-xl bg-forest-700 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-yellow-400" />
                </div>
                <h1 className="font-display text-2xl font-semibold text-cream-50">
                  AI Pricing Analysis
                </h1>
              </div>
              <p className="text-forest-300 text-sm">
                AI-generated comparable sales and price recommendation.
              </p>
            </div>
            {analysis && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => generate(speed)}
                loading={generating}
                className="text-cream-200 hover:bg-forest-800 border border-forest-700 shrink-0"
              >
                <RefreshCw className="h-4 w-4" /> Regenerate
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        {/* ── No analysis state ── */}
        {!analysis && !generating && (
          <Card className="max-w-lg mx-auto text-center">
            <CardBody className="py-14">
              <div className="h-16 w-16 rounded-2xl bg-forest-800 flex items-center justify-center mx-auto mb-5">
                <TrendingUp className="h-8 w-8 text-yellow-400" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-forest-900 mb-3">
                Generate Your Pricing Analysis
              </h2>
              <p className="text-forest-500 text-sm mb-8 max-w-xs mx-auto">
                Our AI will analyze comparable sales in your area and recommend a competitive price
                range for your home.
              </p>
              <Button
                size="lg"
                onClick={() => generate(speed)}
                className="bg-yellow-400 hover:bg-yellow-500 text-forest-900 border-yellow-500 font-semibold"
              >
                <TrendingUp className="h-5 w-5" /> Generate Analysis
              </Button>
            </CardBody>
          </Card>
        )}

        {/* ── Generating spinner ── */}
        {generating && (
          <Card className="max-w-lg mx-auto text-center">
            <CardBody className="py-14">
              <div className="h-16 w-16 rounded-2xl bg-forest-800 flex items-center justify-center mx-auto mb-5">
                <div className="h-8 w-8 rounded-full border-4 border-yellow-400 border-t-transparent animate-spin" />
              </div>
              <h2 className="font-display text-xl font-semibold text-forest-900 mb-2">
                Analyzing your property…
              </h2>
              <p className="text-forest-500 text-sm">
                Finding comparables and calculating your price range. This takes about 15 seconds.
              </p>
            </CardBody>
          </Card>
        )}

        {/* ── Analysis results ── */}
        {analysis && !generating && (
          <>
            {/* Price recommendation */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-2 bg-forest-900 rounded-2xl p-8 text-cream-50">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <p className="text-forest-300 text-sm mb-1 font-medium tracking-wide uppercase text-xs">
                      Recommended Price Range
                    </p>
                    <div className="font-display text-4xl font-bold text-cream-50">
                      {formatPrice(analysis.parsed.recommendedPriceMin)}{' '}
                      <span className="text-forest-400">–</span>{' '}
                      {formatPrice(analysis.parsed.recommendedPriceMax)}
                    </div>
                  </div>
                  <div className="text-center">
                    <div
                      className={`inline-flex flex-col items-center px-4 py-2 rounded-xl font-semibold
                        ${analysis.parsed.confidenceScore >= 80 ? 'bg-forest-700 text-yellow-400' : 'bg-forest-800 text-forest-300'}`}
                    >
                      <span className="font-display text-2xl font-bold">
                        {analysis.parsed.confidenceScore}%
                      </span>
                      <span className="text-xs mt-0.5">confidence</span>
                    </div>
                  </div>
                </div>
                <div className="bg-forest-800/60 rounded-xl px-5 py-4">
                  <p className="text-forest-300 text-xs uppercase tracking-widest font-medium mb-1">
                    Recommended List Price
                  </p>
                  <p className="font-display text-3xl font-semibold text-yellow-400">
                    {formatPrice(analysis.parsed.adjustedPrice)}
                  </p>
                  <p className="text-forest-400 text-xs mt-1">{analysis.parsed.speedNote}</p>
                </div>
              </div>

              {/* Speed slider */}
              <Card>
                <CardBody>
                  <p className="text-xs text-forest-400 uppercase tracking-widest font-medium mb-4">
                    Strategy
                  </p>
                  <div className="flex justify-between text-xs text-forest-500 mb-2">
                    <span className="flex items-center gap-1">
                      <TrendingDown className="h-3.5 w-3.5" /> Sell Fast
                    </span>
                    <span className="flex items-center gap-1">
                      Max Value <TrendingUp className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={speed}
                    onChange={handleSliderChange}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer accent-forest-700"
                  />
                  <div className="mt-3 text-center">
                    <span className="text-forest-600 text-xs">
                      {speed < 30 ? 'Prioritizing fast sale' : speed > 70 ? 'Maximizing value' : 'Balanced approach'}
                    </span>
                  </div>
                  <p className="text-xs text-forest-400 mt-3 text-center leading-relaxed">
                    Slide to adjust — price recalculates automatically.
                  </p>
                </CardBody>
              </Card>
            </div>

            {/* Comparable properties */}
            <div>
              <h2 className="font-display text-xl font-semibold text-forest-900 mb-4">
                Comparable Properties
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {analysis.parsed.comparables.map((comp, i) => (
                  <Card key={i}>
                    <CardBody className="py-4">
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-start gap-2">
                          <Home className="h-4 w-4 text-forest-400 mt-0.5 shrink-0" />
                          <p className="text-forest-800 text-sm font-medium leading-snug">
                            {comp.address}
                          </p>
                        </div>
                        <SimilarityBadge similarity={comp.similarity} />
                      </div>
                      <p className="font-display text-xl font-semibold text-forest-900 mb-3">
                        {formatPrice(comp.soldPrice)}
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-forest-500 mb-2">
                        <span>{comp.sqft.toLocaleString()} sqft</span>
                        <span>{comp.bedrooms}bd / {comp.bathrooms}ba</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-forest-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> {comp.soldDate}
                        </span>
                        <span className="flex items-center gap-1">
                          <BarChart2 className="h-3 w-3" /> {comp.daysOnMarket}d on market
                        </span>
                      </div>
                    </CardBody>
                  </Card>
                ))}
              </div>
              <p className="text-xs text-forest-400 mt-3 flex items-start gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0 text-yellow-500" />
                DISCLAIMER: AI-estimated comparables based on public data — not verified MLS
                listings. Consult a licensed appraiser for an official valuation.
              </p>
            </div>

            {/* Analysis text */}
            <div className="grid md:grid-cols-3 gap-6">
              {[
                { label: 'Market Summary', text: analysis.parsed.marketSummary },
                { label: 'Pricing Rationale', text: analysis.parsed.pricingRationale },
                { label: 'Speed & Strategy', text: analysis.parsed.speedNote },
              ].map(({ label, text }) => (
                <Card key={label}>
                  <CardHeader>
                    <h3 className="font-display text-sm font-semibold text-forest-800">{label}</h3>
                  </CardHeader>
                  <CardBody>
                    <p className="text-forest-600 text-sm leading-relaxed">{text}</p>
                  </CardBody>
                </Card>
              ))}
            </div>

            {/* Value drivers & risks */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <h3 className="font-display text-base font-semibold text-forest-900 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-forest-600" /> Value Drivers
                  </h3>
                </CardHeader>
                <CardBody>
                  <ul className="space-y-2">
                    {analysis.parsed.valueDrivers.map((driver, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-forest-700">
                        <CheckCircle className="h-4 w-4 text-forest-600 mt-0.5 shrink-0" />
                        {driver}
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>

              <Card>
                <CardHeader>
                  <h3 className="font-display text-base font-semibold text-forest-900 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-yellow-500" /> Risk Factors
                  </h3>
                </CardHeader>
                <CardBody>
                  <ul className="space-y-2">
                    {analysis.parsed.riskFactors.map((risk, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-forest-700">
                        <AlertCircle className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
                        {risk}
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
