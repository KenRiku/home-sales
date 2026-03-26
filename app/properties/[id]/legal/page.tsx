'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardBody } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import {
  FileText,
  ArrowLeft,
  Copy,
  RefreshCw,
  CheckCheck,
  AlertTriangle,
  ShieldAlert,
  Info,
  CheckSquare,
  Square,
  Scale,
  MapPin,
} from 'lucide-react'

interface DisclosureItem {
  item: string
  required: boolean
  description: string
}

interface DisclosureCategory {
  category: string
  items: DisclosureItem[]
}

interface AttorneyFlag {
  section: string
  flag: string
  severity: 'High' | 'Medium' | 'Low'
  reason: string
}

interface ParsedDocs {
  purchaseAgreement: string
  disclosureChecklist: DisclosureCategory[]
  attorneyFlags: AttorneyFlag[]
  stateNotes?: string
}

interface LegalData {
  parsed: ParsedDocs
  state?: string
}

function CopyButton({ text }: { text: string }) {
  const { toast } = useToast()
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast('Copied to clipboard!', 'success')
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast('Failed to copy. Please copy manually.', 'error')
    }
  }

  return (
    <Button size="sm" variant="outline" onClick={handleCopy} className="gap-1.5 shrink-0">
      {copied ? <CheckCheck className="h-4 w-4 text-forest-600" /> : <Copy className="h-4 w-4" />}
      {copied ? 'Copied!' : 'Copy'}
    </Button>
  )
}

function SeverityBadge({ severity }: { severity: 'High' | 'Medium' | 'Low' }) {
  const styles: Record<string, string> = {
    High: 'bg-red-100 text-red-700 border border-red-200',
    Medium: 'bg-amber-100 text-amber-700 border border-amber-200',
    Low: 'bg-yellow-100 text-yellow-700 border border-yellow-200',
  }
  const icons: Record<string, React.ElementType> = {
    High: ShieldAlert,
    Medium: AlertTriangle,
    Low: Info,
  }
  const Icon = icons[severity]
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${styles[severity]}`}>
      <Icon className="h-3 w-3" />
      {severity}
    </span>
  )
}

export default function LegalPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { toast } = useToast()

  const [docs, setDocs] = useState<LegalData | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [checked, setChecked] = useState<Set<string>>(new Set())

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/properties/${id}/legal`)
        if (res.ok) {
          const data = await res.json()
          setDocs(data)
        }
      } catch {
        // no docs yet
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const generate = useCallback(async () => {
    setGenerating(true)
    try {
      const res = await fetch(`/api/properties/${id}/legal`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      if (!res.ok) {
        const err = await res.json()
        toast(err.error ?? 'Failed to generate legal documents.', 'error')
        return
      }
      const data = await res.json()
      setDocs(data)
      setChecked(new Set())
      toast('Legal documents generated!', 'success')
    } catch {
      toast('An unexpected error occurred.', 'error')
    } finally {
      setGenerating(false)
    }
  }, [id, toast])

  function toggleCheck(key: string) {
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const highFlags = docs?.parsed.attorneyFlags.filter((f) => f.severity === 'High').length ?? 0
  const totalFlags = docs?.parsed.attorneyFlags.length ?? 0

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-50 flex items-center justify-center font-body">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-forest-700 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-forest-600 font-medium">Loading legal documents…</p>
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
                  <FileText className="h-5 w-5 text-yellow-400" />
                </div>
                <h1 className="font-display text-2xl font-semibold text-cream-50">
                  AI Legal Documents
                </h1>
                {docs && totalFlags > 0 && (
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full
                      ${highFlags > 0 ? 'bg-red-500 text-white' : 'bg-amber-400 text-amber-900'}`}
                  >
                    {totalFlags} attorney flag{totalFlags !== 1 ? 's' : ''}
                  </span>
                )}
              </div>
              <p className="text-forest-300 text-sm">
                State-specific purchase agreement and disclosure checklist.
              </p>
            </div>
            {docs && (
              <Button
                size="sm"
                variant="ghost"
                onClick={generate}
                loading={generating}
                className="text-cream-200 hover:bg-forest-800 border border-forest-700 shrink-0"
              >
                <RefreshCw className="h-4 w-4" /> Regenerate
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Legal disclaimer banner */}
      <div className="bg-red-600 px-6 py-3">
        <div className="max-w-5xl mx-auto flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-white shrink-0 mt-0.5" />
          <p className="text-white text-sm font-medium">
            <strong>TEMPLATE ONLY — This is not legal advice.</strong> These documents are templates
            for informational purposes only. Consult a licensed real estate attorney in your state
            before using, signing, or presenting any legal documents.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        {/* ── No docs state ── */}
        {!docs && !generating && (
          <Card className="max-w-lg mx-auto text-center">
            <CardBody className="py-14">
              <div className="h-16 w-16 rounded-2xl bg-forest-800 flex items-center justify-center mx-auto mb-5">
                <Scale className="h-8 w-8 text-yellow-400" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-forest-900 mb-3">
                Generate Legal Documents
              </h2>
              <p className="text-forest-500 text-sm mb-8 max-w-xs mx-auto">
                Our AI will generate a state-specific purchase agreement template, disclosure
                checklist, and flag items that need attorney review.
              </p>
              <Button
                size="lg"
                onClick={generate}
                className="bg-yellow-400 hover:bg-yellow-500 text-forest-900 border-yellow-500 font-semibold"
              >
                <FileText className="h-5 w-5" /> Generate Documents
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
                Drafting your legal documents…
              </h2>
              <p className="text-forest-500 text-sm">
                Generating templates tailored to your state. This takes about 20 seconds.
              </p>
            </CardBody>
          </Card>
        )}

        {/* ── Documents ── */}
        {docs && !generating && (
          <>
            {/* ── Purchase Agreement ── */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-forest-900 flex items-center gap-2">
                      <FileText className="h-5 w-5 text-forest-600" /> Purchase Agreement Template
                    </h2>
                    <p className="text-forest-400 text-xs mt-0.5">
                      Fields in [BRACKETS] must be filled in before use.
                    </p>
                  </div>
                  <CopyButton text={docs.parsed.purchaseAgreement} />
                </div>
              </CardHeader>
              <CardBody>
                <div className="bg-cream-50 rounded-xl border border-cream-200 p-6 max-h-[400px] overflow-y-auto">
                  <pre className="text-forest-800 text-xs leading-loose whitespace-pre-wrap font-mono">
                    {docs.parsed.purchaseAgreement}
                  </pre>
                </div>
                <div className="mt-3 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-forest-500 leading-relaxed">
                    This template has not been reviewed by an attorney. Items in [brackets] require
                    your specific information. Have a licensed attorney review before use.
                  </p>
                </div>
              </CardBody>
            </Card>

            {/* ── Attorney Flags ── */}
            {docs.parsed.attorneyFlags.length > 0 && (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="font-display text-xl font-semibold text-forest-900">
                    Attorney Flags
                  </h2>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full
                      ${highFlags > 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}
                  >
                    {totalFlags} item{totalFlags !== 1 ? 's' : ''} to review
                  </span>
                </div>
                <div className="space-y-3">
                  {docs.parsed.attorneyFlags.map((flag, i) => (
                    <Card key={i}>
                      <CardBody className="py-4">
                        <div className="flex items-start gap-4">
                          <SeverityBadge severity={flag.severity} />
                          <div className="flex-1 min-w-0">
                            <p className="text-forest-500 text-xs font-medium uppercase tracking-wide mb-0.5">
                              {flag.section}
                            </p>
                            <p className="text-forest-900 text-sm font-semibold mb-1">{flag.flag}</p>
                            <p className="text-forest-500 text-sm leading-relaxed">{flag.reason}</p>
                          </div>
                        </div>
                      </CardBody>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* ── Disclosure Checklist ── */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="font-display text-xl font-semibold text-forest-900">
                  Disclosure Checklist
                </h2>
                <span className="text-xs text-forest-400 bg-cream-200 px-2 py-1 rounded-full">
                  {checked.size} of{' '}
                  {docs.parsed.disclosureChecklist.reduce((acc, cat) => acc + cat.items.length, 0)}{' '}
                  reviewed
                </span>
              </div>
              <p className="text-forest-500 text-sm mb-6">
                Check off each item as you review it. These are UI checkboxes only — progress is not
                saved.
              </p>
              <div className="space-y-6">
                {docs.parsed.disclosureChecklist.map((category) => (
                  <Card key={category.category}>
                    <CardHeader>
                      <h3 className="font-display text-base font-semibold text-forest-900">
                        {category.category}
                      </h3>
                    </CardHeader>
                    <CardBody className="py-0 divide-y divide-cream-100">
                      {category.items.map((item, i) => {
                        const key = `${category.category}-${i}`
                        const isChecked = checked.has(key)
                        return (
                          <button
                            key={i}
                            onClick={() => toggleCheck(key)}
                            className="w-full flex items-start gap-3 py-3.5 text-left hover:bg-cream-50 transition-colors px-0 -mx-0 group"
                          >
                            <div className="mt-0.5 shrink-0 text-forest-500 group-hover:text-forest-700 transition-colors">
                              {isChecked ? (
                                <CheckSquare className="h-5 w-5 text-forest-700" />
                              ) : (
                                <Square className="h-5 w-5" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                                <p
                                  className={`text-sm font-medium transition-colors
                                    ${isChecked ? 'text-forest-400 line-through' : 'text-forest-900'}`}
                                >
                                  {item.item}
                                </p>
                                {item.required && (
                                  <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-medium">
                                    Required
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-forest-500 leading-relaxed">
                                {item.description}
                              </p>
                            </div>
                          </button>
                        )
                      })}
                    </CardBody>
                  </Card>
                ))}
              </div>
            </div>

            {/* ── State Notes ── */}
            {docs.parsed.stateNotes && (
              <Card className="border-forest-200 bg-forest-50">
                <CardHeader>
                  <h2 className="font-display text-base font-semibold text-forest-900 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-forest-600" /> State-Specific Notes
                    {docs.state && (
                      <span className="text-xs bg-forest-200 text-forest-700 px-2 py-0.5 rounded-full font-medium">
                        {docs.state}
                      </span>
                    )}
                  </h2>
                </CardHeader>
                <CardBody>
                  <p className="text-forest-700 text-sm leading-relaxed">{docs.parsed.stateNotes}</p>
                </CardBody>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  )
}
