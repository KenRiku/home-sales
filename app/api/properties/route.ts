import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const propertySchema = z.object({
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  zipCode: z.string().min(1, 'ZIP code is required'),
  bedrooms: z.coerce.number().min(1),
  bathrooms: z.coerce.number().min(0.5),
  sqft: z.coerce.number().min(100),
  propertyType: z.string().min(1),
  condition: z.string().default('Good'),
  yearBuilt: z.coerce.number().optional().nullable(),
  lotSize: z.coerce.number().optional().nullable(),
  description: z.string().optional().nullable(),
})

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const properties = await prisma.property.findMany({
    where: { userId: session.user.id },
    include: { pricingAnalysis: true, marketingContent: true, legalDocuments: true },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(properties)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const body = await req.json()
    const data = propertySchema.parse(body)
    const property = await prisma.property.create({
      data: { ...data, userId: session.user.id },
    })
    return NextResponse.json(property, { status: 201 })
  } catch (error: any) {
    if (error.name === 'ZodError') return NextResponse.json({ error: error.errors[0].message }, { status: 400 })
    return NextResponse.json({ error: 'Failed to create property' }, { status: 500 })
  }
}
