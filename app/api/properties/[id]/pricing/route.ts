import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { openai } from '@/lib/openai'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const property = await prisma.property.findFirst({
    where: { id: params.id, userId: session.user.id },
  })
  if (!property) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const body = await req.json().catch(() => ({}))
  const speedPreference = body.speedPreference ?? 50

  const prompt = `You are an expert real estate appraiser performing a Comparative Market Analysis (CMA) for a For Sale By Owner home.

Property Details:
- Address: ${property.address}, ${property.city}, ${property.state} ${property.zipCode}
- Type: ${property.propertyType}
- Bedrooms: ${property.bedrooms} | Bathrooms: ${property.bathrooms}
- Square Footage: ${property.sqft.toLocaleString()} sq ft
- Condition: ${property.condition}
${property.yearBuilt ? `- Year Built: ${property.yearBuilt}` : ''}
${property.lotSize ? `- Lot Size: ${property.lotSize} acres` : ''}
${property.description ? `- Additional Details: ${property.description}` : ''}

Speed Preference: ${speedPreference}/100 (0 = maximize value even if slower, 100 = sell as fast as possible)

Generate a comprehensive CMA. Return ONLY valid JSON in this exact structure:
{
  "recommendedPriceMin": <integer dollars>,
  "recommendedPriceMax": <integer dollars>,
  "adjustedPrice": <integer dollars, weighted by speed preference>,
  "confidenceScore": <integer 60-95>,
  "marketSummary": "<2-3 sentences about current market conditions in this area>",
  "pricingRationale": "<2-3 sentences explaining the price range>",
  "speedNote": "<1 sentence on how the speed preference affects pricing>",
  "comparables": [
    {
      "address": "<nearby address>",
      "soldPrice": <integer>,
      "sqft": <integer>,
      "bedrooms": <integer>,
      "bathrooms": <number>,
      "daysOnMarket": <integer>,
      "soldDate": "<Month Year>",
      "similarity": "<High|Medium|Low>",
      "notes": "<brief note>"
    }
  ],
  "valueDrivers": ["<factor 1>", "<factor 2>", "<factor 3>"],
  "riskFactors": ["<risk 1>", "<risk 2>"]
}`

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.7,
  })

  const result = JSON.parse(completion.choices[0].message.content!)

  const analysis = await prisma.pricingAnalysis.upsert({
    where: { propertyId: params.id },
    create: {
      propertyId: params.id,
      recommendedPriceMin: result.recommendedPriceMin,
      recommendedPriceMax: result.recommendedPriceMax,
      adjustedPrice: result.adjustedPrice,
      confidenceScore: result.confidenceScore,
      comparables: result.comparables,
      speedPreference,
      fullAnalysis: JSON.stringify(result),
    },
    update: {
      recommendedPriceMin: result.recommendedPriceMin,
      recommendedPriceMax: result.recommendedPriceMax,
      adjustedPrice: result.adjustedPrice,
      confidenceScore: result.confidenceScore,
      comparables: result.comparables,
      speedPreference,
      fullAnalysis: JSON.stringify(result),
    },
  })

  return NextResponse.json({ ...analysis, parsed: result })
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const analysis = await prisma.pricingAnalysis.findFirst({
    where: { propertyId: params.id, property: { userId: session.user.id } },
  })
  if (!analysis) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ ...analysis, parsed: JSON.parse(analysis.fullAnalysis) })
}
