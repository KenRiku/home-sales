import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { openai } from '@/lib/openai'

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const property = await prisma.property.findFirst({
    where: { id: params.id, userId: session.user.id },
    include: { pricingAnalysis: true },
  })
  if (!property) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const priceRange = property.pricingAnalysis
    ? `$${property.pricingAnalysis.recommendedPriceMin.toLocaleString()}–$${property.pricingAnalysis.recommendedPriceMax.toLocaleString()}`
    : 'competitively priced'

  const prompt = `You are an expert real estate copywriter. Generate professional marketing content for this FSBO listing.

Property:
- ${property.bedrooms}BR/${property.bathrooms}BA ${property.propertyType}
- ${property.sqft.toLocaleString()} sq ft at ${property.address}, ${property.city}, ${property.state}
- Condition: ${property.condition}
${property.yearBuilt ? `- Built: ${property.yearBuilt}` : ''}
- Price: ${priceRange}
${property.description ? `- Notes: ${property.description}` : ''}

Return ONLY valid JSON:
{
  "listingDescription": "<professional MLS-style listing description, 150-200 words>",
  "socialPosts": [
    {
      "platform": "Instagram",
      "content": "<engaging post with emojis and hashtags, under 200 chars>",
      "hashtags": ["#RealEstate", "#ForSale", ...]
    },
    {
      "platform": "Facebook",
      "content": "<warm community-focused post, 100-150 words>",
      "hashtags": ["#HomeForSale", ...]
    },
    {
      "platform": "Twitter/X",
      "content": "<punchy tweet under 280 chars with key highlights>",
      "hashtags": ["#FSBO", "#RealEstate", ...]
    }
  ],
  "buyerEmail": {
    "subject": "<compelling email subject line>",
    "body": "<professional buyer outreach email, 150-200 words, with [YOUR NAME] and [CONTACT INFO] placeholders>"
  }
}`

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.8,
  })

  const result = JSON.parse(completion.choices[0].message.content!)

  const content = await prisma.marketingContent.upsert({
    where: { propertyId: params.id },
    create: {
      propertyId: params.id,
      listingDescription: result.listingDescription,
      socialPosts: result.socialPosts,
      buyerEmail: JSON.stringify(result.buyerEmail),
    },
    update: {
      listingDescription: result.listingDescription,
      socialPosts: result.socialPosts,
      buyerEmail: JSON.stringify(result.buyerEmail),
    },
  })

  return NextResponse.json({ ...content, parsed: result })
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const content = await prisma.marketingContent.findFirst({
    where: { propertyId: params.id, property: { userId: session.user.id } },
  })
  if (!content) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ ...content, parsed: { listingDescription: content.listingDescription, socialPosts: content.socialPosts, buyerEmail: JSON.parse(content.buyerEmail) } })
}
