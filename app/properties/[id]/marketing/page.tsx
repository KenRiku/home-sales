'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardBody } from '@/components/ui/card'
import { useToast } from '@/components/ui/toast'
import {
  Megaphone,
  ArrowLeft,
  Copy,
  RefreshCw,
  CheckCheck,
  Camera,
  Globe,
  Hash,
  Mail,
  FileText,
} from 'lucide-react'

interface SocialPost {
  platform: 'Instagram' | 'Facebook' | 'Twitter/X'
  content: string
  hashtags: string[]
}

interface BuyerEmail {
  subject: string
  body: string
}

interface ParsedContent {
  listingDescription: string
  socialPosts: SocialPost[]
  buyerEmail: BuyerEmail
}

interface MarketingData {
  parsed: ParsedContent
}

type ActiveTab = 'listing' | 'social' | 'email'

const PLATFORM_ICONS: Record<string, React.ElementType> = {
  Instagram: Camera,
  Facebook: Globe,
  'Twitter/X': Hash,
}

const PLATFORM_COLORS: Record<string, string> = {
  Instagram: 'bg-gradient-to-br from-purple-500 to-pink-500',
  Facebook: 'bg-blue-600',
  'Twitter/X': 'bg-black',
}

function CopyButton({ text, label }: { text: string; label?: string }) {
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
      {label ?? (copied ? 'Copied!' : 'Copy')}
    </Button>
  )
}

export default function MarketingPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { toast } = useToast()

  const [content, setContent] = useState<MarketingData | null>(null)
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [activeTab, setActiveTab] = useState<ActiveTab>('listing')

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/properties/${id}/marketing`)
        if (res.ok) {
          const data = await res.json()
          setContent(data)
        }
      } catch {
        // no content yet
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const generate = useCallback(async () => {
    setGenerating(true)
    try {
      const res = await fetch(`/api/properties/${id}/marketing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      if (!res.ok) {
        const err = await res.json()
        toast(err.error ?? 'Failed to generate marketing content.', 'error')
        return
      }
      const data = await res.json()
      setContent(data)
      toast('Marketing content generated!', 'success')
    } catch {
      toast('An unexpected error occurred.', 'error')
    } finally {
      setGenerating(false)
    }
  }, [id, toast])

  const tabs: { key: ActiveTab; label: string; icon: React.ElementType }[] = [
    { key: 'listing', label: 'Listing', icon: FileText },
    { key: 'social', label: 'Social Media', icon: Megaphone },
    { key: 'email', label: 'Buyer Email', icon: Mail },
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-50 flex items-center justify-center font-body">
        <div className="text-center">
          <div className="h-12 w-12 rounded-full border-4 border-forest-700 border-t-transparent animate-spin mx-auto mb-4" />
          <p className="text-forest-600 font-medium">Loading marketing content…</p>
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
                  <Megaphone className="h-5 w-5 text-yellow-400" />
                </div>
                <h1 className="font-display text-2xl font-semibold text-cream-50">
                  AI Marketing Content
                </h1>
              </div>
              <p className="text-forest-300 text-sm">
                Professional listing copy, social posts, and buyer outreach.
              </p>
            </div>
            {content && (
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

      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* ── No content state ── */}
        {!content && !generating && (
          <Card className="max-w-lg mx-auto text-center">
            <CardBody className="py-14">
              <div className="h-16 w-16 rounded-2xl bg-forest-800 flex items-center justify-center mx-auto mb-5">
                <Megaphone className="h-8 w-8 text-yellow-400" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-forest-900 mb-3">
                Generate Marketing Content
              </h2>
              <p className="text-forest-500 text-sm mb-8 max-w-xs mx-auto">
                Our AI will write a professional listing description, social media posts for all
                major platforms, and a buyer outreach email.
              </p>
              <Button
                size="lg"
                onClick={generate}
                className="bg-yellow-400 hover:bg-yellow-500 text-forest-900 border-yellow-500 font-semibold"
              >
                <Megaphone className="h-5 w-5" /> Generate Content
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
                Writing your marketing content…
              </h2>
              <p className="text-forest-500 text-sm">
                Crafting your listing, social posts, and buyer email. Just a moment.
              </p>
            </CardBody>
          </Card>
        )}

        {/* ── Content tabs ── */}
        {content && !generating && (
          <>
            {/* Tab nav */}
            <div className="flex gap-1 bg-white border border-cream-200 rounded-xl p-1.5 mb-8 w-fit shadow-sm">
              {tabs.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
                    ${activeTab === key
                      ? 'bg-forest-900 text-cream-50 shadow-sm'
                      : 'text-forest-600 hover:bg-cream-100 hover:text-forest-900'
                    }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </button>
              ))}
            </div>

            {/* ── Listing tab ── */}
            {activeTab === 'listing' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-forest-900 flex items-center gap-2">
                      <FileText className="h-5 w-5 text-forest-600" /> Listing Description
                    </h2>
                    <CopyButton text={content.parsed.listingDescription} />
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="bg-cream-50 rounded-xl p-6 border border-cream-200">
                    <p className="text-forest-800 text-sm leading-loose whitespace-pre-line">
                      {content.parsed.listingDescription}
                    </p>
                  </div>
                  <p className="text-xs text-forest-400 mt-3">
                    {content.parsed.listingDescription.split(' ').length} words
                  </p>
                </CardBody>
              </Card>
            )}

            {/* ── Social Media tab ── */}
            {activeTab === 'social' && (
              <div className="space-y-5">
                {content.parsed.socialPosts.map((post) => {
                  const Icon = PLATFORM_ICONS[post.platform] ?? Megaphone
                  const bgColor = PLATFORM_COLORS[post.platform] ?? 'bg-forest-700'
                  return (
                    <Card key={post.platform}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`h-9 w-9 rounded-xl ${bgColor} flex items-center justify-center`}>
                              <Icon className="h-5 w-5 text-white" />
                            </div>
                            <h3 className="font-display text-base font-semibold text-forest-900">
                              {post.platform}
                            </h3>
                          </div>
                          <CopyButton text={`${post.content}\n\n${post.hashtags.join(' ')}`} />
                        </div>
                      </CardHeader>
                      <CardBody>
                        <div className="bg-cream-50 rounded-xl p-5 border border-cream-200 mb-3">
                          <p className="text-forest-800 text-sm leading-relaxed whitespace-pre-line mb-3">
                            {post.content}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {post.hashtags.map((tag) => (
                              <span
                                key={tag}
                                className="text-xs text-forest-600 bg-forest-100 px-2 py-0.5 rounded-full"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-forest-400">
                          {post.content.length} characters
                        </p>
                      </CardBody>
                    </Card>
                  )
                })}
              </div>
            )}

            {/* ── Buyer Email tab ── */}
            {activeTab === 'email' && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-forest-900 flex items-center gap-2">
                      <Mail className="h-5 w-5 text-forest-600" /> Buyer Outreach Email
                    </h2>
                    <CopyButton
                      text={`Subject: ${content.parsed.buyerEmail.subject}\n\n${content.parsed.buyerEmail.body}`}
                    />
                  </div>
                </CardHeader>
                <CardBody className="space-y-4">
                  <div>
                    <p className="text-xs text-forest-400 uppercase tracking-widest font-medium mb-2">
                      Subject Line
                    </p>
                    <div className="bg-forest-900 rounded-xl px-5 py-3 flex items-center justify-between gap-4">
                      <p className="text-cream-100 text-sm font-medium">
                        {content.parsed.buyerEmail.subject}
                      </p>
                      <CopyButton text={content.parsed.buyerEmail.subject} label="Copy" />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-forest-400 uppercase tracking-widest font-medium mb-2">
                      Email Body
                    </p>
                    <div className="bg-cream-50 rounded-xl p-6 border border-cream-200">
                      <p className="text-forest-800 text-sm leading-loose whitespace-pre-line">
                        {content.parsed.buyerEmail.body}
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-forest-400 flex items-start gap-1.5">
                    <span className="text-yellow-500">⚠</span>
                    Replace <code className="bg-cream-200 px-1 rounded text-xs">[YOUR NAME]</code> and{' '}
                    <code className="bg-cream-200 px-1 rounded text-xs">[CONTACT INFO]</code> with
                    your actual details before sending.
                  </p>
                </CardBody>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  )
}
