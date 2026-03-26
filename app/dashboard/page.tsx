import { redirect } from 'next/navigation'
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { formatPrice } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardBody } from '@/components/ui/card'
import {
  TrendingUp,
  Megaphone,
  FileText,
  CheckCircle,
  Lock,
  PlusCircle,
  ArrowRight,
  Home,
  MapPin,
  BedDouble,
  Bath,
  Ruler,
} from 'lucide-react'

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const properties = await prisma.property.findMany({
    where: { userId: session.user.id },
    include: { pricingAnalysis: true, marketingContent: true, legalDocuments: true },
    orderBy: { createdAt: 'desc' },
  })

  const property = properties[0] ?? null
  const hasPricing = !!property?.pricingAnalysis
  const hasMarketing = !!property?.marketingContent
  const hasLegal = !!property?.legalDocuments

  const stages = [
    { label: 'Pricing', done: hasPricing },
    { label: 'Marketing', done: hasMarketing },
    { label: 'Legal', done: hasLegal },
  ]

  const features = [
    {
      icon: TrendingUp,
      title: 'AI Pricing',
      description: 'Comparable sales analysis and recommended price range with confidence score.',
      href: property ? `/properties/${property.id}/pricing` : '/properties/new',
      done: hasPricing,
      locked: false,
    },
    {
      icon: Megaphone,
      title: 'AI Marketing',
      description: 'Listing description, social media posts, and buyer email templates.',
      href: property ? `/properties/${property.id}/marketing` : '/properties/new',
      done: hasMarketing,
      locked: !hasPricing,
    },
    {
      icon: FileText,
      title: 'AI Legal',
      description: 'Purchase agreement template, disclosure checklist, and attorney flags.',
      href: property ? `/properties/${property.id}/legal` : '/properties/new',
      done: hasLegal,
      locked: !hasMarketing,
    },
  ]

  return (
    <div className="min-h-screen bg-cream-50 font-body">
      {/* ── Header ── */}
      <div className="bg-forest-900 px-6 py-10">
        <div className="max-w-5xl mx-auto">
          <p className="text-forest-300 text-sm mb-1">Welcome back</p>
          <h1 className="font-display text-3xl font-semibold text-cream-50">
            {session.user.name ?? session.user.email}
          </h1>
          {property && (
            <p className="text-forest-300 text-sm mt-2 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {property.address}, {property.city}, {property.state}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* ── No property state ── */}
        {!property && (
          <div className="mb-10">
            <Card className="max-w-xl mx-auto text-center">
              <CardBody className="py-14">
                <div className="h-16 w-16 rounded-2xl bg-forest-800 flex items-center justify-center mx-auto mb-5">
                  <Home className="h-8 w-8 text-yellow-400" />
                </div>
                <h2 className="font-display text-2xl font-semibold text-forest-900 mb-3">
                  Add your property
                </h2>
                <p className="text-forest-500 text-sm mb-8 max-w-xs mx-auto">
                  You haven&apos;t added a property yet. Get started by entering your home&apos;s
                  details to unlock AI pricing, marketing, and legal tools.
                </p>
                <Link href="/properties/new">
                  <Button
                    size="lg"
                    className="bg-yellow-400 hover:bg-yellow-500 text-forest-900 border-yellow-500 font-semibold"
                  >
                    <PlusCircle className="h-5 w-5" /> Add Your Property
                  </Button>
                </Link>
              </CardBody>
            </Card>
          </div>
        )}

        {/* ── Property card ── */}
        {property && (
          <div className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-semibold text-forest-900">Your Property</h2>
              <Link href="/properties/new">
                <Button size="sm" variant="outline" className="gap-1.5">
                  <PlusCircle className="h-4 w-4" /> Add Another
                </Button>
              </Link>
            </div>

            <Card>
              <CardBody>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                  <div>
                    <p className="font-display text-lg font-semibold text-forest-900 mb-1">
                      {property.address}
                    </p>
                    <p className="text-forest-500 text-sm mb-4">
                      {property.city}, {property.state} {property.zipCode}
                    </p>
                    <div className="flex flex-wrap gap-4 text-sm text-forest-600">
                      <span className="flex items-center gap-1.5">
                        <BedDouble className="h-4 w-4 text-forest-400" />
                        {property.bedrooms} bed
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Bath className="h-4 w-4 text-forest-400" />
                        {property.bathrooms} bath
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Ruler className="h-4 w-4 text-forest-400" />
                        {property.sqft.toLocaleString()} sqft
                      </span>
                      <span className="text-forest-400">•</span>
                      <span>{property.propertyType}</span>
                    </div>
                    {property.pricingAnalysis && (
                      <p className="mt-3 text-forest-700 font-medium text-sm">
                        Recommended:{' '}
                        <span className="text-forest-900 font-semibold">
                          {formatPrice(property.pricingAnalysis.recommendedPriceMin)} –{' '}
                          {formatPrice(property.pricingAnalysis.recommendedPriceMax)}
                        </span>
                      </p>
                    )}
                  </div>

                  {/* Stage progress */}
                  <div className="shrink-0">
                    <p className="text-xs text-forest-400 uppercase tracking-widest font-medium mb-3">
                      Progress
                    </p>
                    <div className="flex items-center gap-2">
                      {stages.map((stage, i) => (
                        <div key={stage.label} className="flex items-center gap-2">
                          <div className="flex flex-col items-center gap-1">
                            <div
                              className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium transition-colors
                                ${stage.done ? 'bg-forest-700 text-cream-50' : 'bg-cream-200 text-forest-400'}`}
                            >
                              {stage.done ? <CheckCircle className="h-4 w-4" /> : i + 1}
                            </div>
                            <span className="text-xs text-forest-500">{stage.label}</span>
                          </div>
                          {i < stages.length - 1 && (
                            <div
                              className={`h-0.5 w-8 mb-4 rounded-full transition-colors
                                ${stage.done ? 'bg-forest-600' : 'bg-cream-300'}`}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardBody>
            </Card>
          </div>
        )}

        {/* ── Feature cards ── */}
        <div>
          <h2 className="font-display text-xl font-semibold text-forest-900 mb-4">AI Tools</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, description, href, done, locked }) => (
              <div
                key={title}
                className={`relative bg-white rounded-xl border shadow-sm transition-all duration-200
                  ${locked ? 'opacity-60 border-cream-200' : 'border-cream-200 hover:shadow-md hover:border-forest-200'}`}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className={`h-11 w-11 rounded-xl flex items-center justify-center
                        ${done ? 'bg-forest-700' : locked ? 'bg-cream-200' : 'bg-forest-800'}`}
                    >
                      <Icon className={`h-5 w-5 ${done || !locked ? 'text-yellow-400' : 'text-forest-400'}`} />
                    </div>
                    {done && (
                      <span className="inline-flex items-center gap-1 bg-forest-100 text-forest-700 text-xs font-medium px-2 py-1 rounded-full">
                        <CheckCircle className="h-3 w-3" /> Done
                      </span>
                    )}
                    {locked && !done && (
                      <span className="inline-flex items-center gap-1 bg-cream-200 text-forest-400 text-xs font-medium px-2 py-1 rounded-full">
                        <Lock className="h-3 w-3" /> Locked
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-forest-900 mb-2">{title}</h3>
                  <p className="text-forest-500 text-sm leading-relaxed mb-5">{description}</p>
                  {locked ? (
                    <p className="text-xs text-forest-400">
                      Complete the previous step to unlock.
                    </p>
                  ) : (
                    <Link href={href}>
                      <Button
                        size="sm"
                        variant={done ? 'outline' : 'primary'}
                        className={done ? '' : 'bg-forest-700 text-cream-50 border-forest-800 hover:bg-forest-800'}
                      >
                        {done ? 'View & Edit' : 'Get Started'}{' '}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
