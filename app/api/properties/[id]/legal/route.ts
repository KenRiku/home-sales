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

  const prompt = `You are a real estate legal document specialist. Generate a TEMPLATE purchase agreement and disclosure checklist for ${property.state}. These are TEMPLATES ONLY for educational purposes — not legal advice.

Property: ${property.address}, ${property.city}, ${property.state} ${property.zipCode}
Type: ${property.propertyType} | ${property.bedrooms}BR/${property.bathrooms}BA | ${property.sqft} sq ft

Return ONLY valid JSON:
{
  "purchaseAgreement": "<full purchase agreement template text, 400-600 words, with [BRACKETS] for variable fields, clearly marked TEMPLATE>",
  "disclosureChecklist": [
    {
      "category": "<category name>",
      "items": [
        {
          "item": "<disclosure item>",
          "required": <true|false>,
          "description": "<brief explanation>"
        }
      ]
    }
  ],
  "attorneyFlags": [
    {
      "section": "<section name>",
      "flag": "<what needs attorney review>",
      "severity": "<High|Medium|Low>",
      "reason": "<why this is important>"
    }
  ],
  "stateNotes": "<2-3 sentences about ${property.state}-specific real estate laws and requirements>"
}`

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.5,
  })

  const result = JSON.parse(completion.choices[0].message.content!)

  const docs = await prisma.legalDocuments.upsert({
    where: { propertyId: params.id },
    create: {
      propertyId: params.id,
      state: property.state,
      purchaseAgreement: result.purchaseAgreement,
      disclosureChecklist: result.disclosureChecklist,
      attorneyFlags: result.attorneyFlags,
    },
    update: {
      state: property.state,
      purchaseAgreement: result.purchaseAgreement,
      disclosureChecklist: result.disclosureChecklist,
      attorneyFlags: result.attorneyFlags,
    },
  })

  return NextResponse.json({ ...docs, parsed: result })
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const docs = await prisma.legalDocuments.findFirst({
    where: { propertyId: params.id, property: { userId: session.user.id } },
  })
  if (!docs) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ ...docs, parsed: { purchaseAgreement: docs.purchaseAgreement, disclosureChecklist: docs.disclosureChecklist, attorneyFlags: docs.attorneyFlags } })
}
