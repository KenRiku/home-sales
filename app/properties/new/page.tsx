'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useToast } from '@/components/ui/toast'
import { CheckCircle, ChevronRight, ChevronLeft } from 'lucide-react'

const STATES = [
  { value: 'CA', label: 'California (CA)' },
  { value: 'TX', label: 'Texas (TX)' },
  { value: 'FL', label: 'Florida (FL)' },
  { value: 'CO', label: 'Colorado (CO)' },
  { value: 'NC', label: 'North Carolina (NC)' },
]

const STEPS = ['Address', 'Details', 'Condition', 'Review']

interface FormData {
  // Step 1
  address: string
  city: string
  state: string
  zipCode: string
  // Step 2
  bedrooms: string
  bathrooms: string
  sqft: string
  propertyType: string
  // Step 3
  condition: string
  yearBuilt: string
  lotSize: string
  description: string
}

interface FieldErrors {
  [key: string]: string | undefined
}

const initialForm: FormData = {
  address: '',
  city: '',
  state: 'CA',
  zipCode: '',
  bedrooms: '3',
  bathrooms: '2',
  sqft: '',
  propertyType: 'Single Family',
  condition: 'Good',
  yearBuilt: '',
  lotSize: '',
  description: '',
}

function validateStep(step: number, form: FormData): FieldErrors {
  const errors: FieldErrors = {}
  if (step === 0) {
    if (!form.address.trim()) errors.address = 'Address is required.'
    if (!form.city.trim()) errors.city = 'City is required.'
    if (!form.state) errors.state = 'State is required.'
    if (!form.zipCode.trim()) errors.zipCode = 'ZIP code is required.'
    else if (!/^\d{5}(-\d{4})?$/.test(form.zipCode.trim())) errors.zipCode = 'Enter a valid ZIP code.'
  } else if (step === 1) {
    if (!form.sqft) errors.sqft = 'Square footage is required.'
    else if (isNaN(Number(form.sqft)) || Number(form.sqft) < 100) errors.sqft = 'Enter a valid square footage (min 100).'
  }
  return errors
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  if (!value) return null
  return (
    <div className="flex justify-between py-2.5 border-b border-cream-200 last:border-0">
      <span className="text-forest-500 text-sm">{label}</span>
      <span className="text-forest-900 text-sm font-medium">{value}</span>
    </div>
  )
}

export default function NewPropertyPage() {
  const router = useRouter()
  const { toast } = useToast()

  const [step, setStep] = useState(0)
  const [form, setForm] = useState<FormData>(initialForm)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [loading, setLoading] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  function handleNext() {
    const errs = validateStep(step, form)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setErrors({})
    setStep((s) => Math.min(s + 1, 3))
  }

  function handleBack() {
    setErrors({})
    setStep((s) => Math.max(s - 1, 0))
  }

  async function handleSubmit() {
    setLoading(true)
    try {
      const payload = {
        address: form.address,
        city: form.city,
        state: form.state,
        zipCode: form.zipCode,
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        sqft: Number(form.sqft),
        propertyType: form.propertyType,
        condition: form.condition,
        yearBuilt: form.yearBuilt ? Number(form.yearBuilt) : null,
        lotSize: form.lotSize ? Number(form.lotSize) : null,
        description: form.description || null,
      }

      const res = await fetch('/api/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json()
        toast(data.error ?? 'Failed to save property.', 'error')
        return
      }

      toast('Property saved! Let\'s run your pricing analysis.', 'success')
      router.push('/dashboard')
    } catch {
      toast('An unexpected error occurred.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-cream-50 font-body">
      {/* Header */}
      <div className="bg-forest-900 px-6 py-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="font-display text-2xl font-semibold text-cream-50 mb-1">
            Add Your Property
          </h1>
          <p className="text-forest-300 text-sm">
            Tell us about your home so we can generate accurate AI insights.
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-10">
        {/* Progress bar */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-3">
            {STEPS.map((label, i) => (
              <div key={label} className="flex items-center gap-2">
                <div className="flex flex-col items-center">
                  <div
                    className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all
                      ${i < step ? 'bg-forest-700 text-cream-50' : i === step ? 'bg-yellow-400 text-forest-900' : 'bg-cream-200 text-forest-400'}`}
                  >
                    {i < step ? <CheckCircle className="h-4 w-4" /> : i + 1}
                  </div>
                  <span
                    className={`text-xs mt-1 font-medium transition-colors
                      ${i === step ? 'text-forest-900' : 'text-forest-400'}`}
                  >
                    {label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`h-0.5 w-12 sm:w-20 mb-4 rounded-full transition-colors
                      ${i < step ? 'bg-forest-600' : 'bg-cream-300'}`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Form card */}
        <div className="bg-white rounded-2xl border border-cream-200 shadow-sm overflow-hidden">
          <div className="px-8 py-6 border-b border-cream-200 bg-cream-50">
            <h2 className="font-display text-lg font-semibold text-forest-900">
              {step === 0 && 'Property Address'}
              {step === 1 && 'Property Details'}
              {step === 2 && 'Condition & Extras'}
              {step === 3 && 'Review & Submit'}
            </h2>
            <p className="text-forest-500 text-sm mt-0.5">
              {step === 0 && 'Where is the property located?'}
              {step === 1 && 'Basic specs of your home.'}
              {step === 2 && 'Additional details that affect pricing.'}
              {step === 3 && 'Confirm everything looks right before saving.'}
            </p>
          </div>

          <div className="px-8 py-7">
            {/* ── Step 1: Address ── */}
            {step === 0 && (
              <div className="space-y-5">
                <Input
                  id="address"
                  name="address"
                  label="Street Address"
                  placeholder="123 Main Street"
                  value={form.address}
                  onChange={handleChange}
                  error={errors.address}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    id="city"
                    name="city"
                    label="City"
                    placeholder="Austin"
                    value={form.city}
                    onChange={handleChange}
                    error={errors.city}
                  />
                  <Input
                    id="zipCode"
                    name="zipCode"
                    label="ZIP Code"
                    placeholder="78701"
                    value={form.zipCode}
                    onChange={handleChange}
                    error={errors.zipCode}
                    maxLength={10}
                  />
                </div>
                <Select
                  id="state"
                  name="state"
                  label="State"
                  value={form.state}
                  onChange={handleChange}
                  options={STATES}
                  error={errors.state}
                />
              </div>
            )}

            {/* ── Step 2: Details ── */}
            {step === 1 && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <Select
                    id="bedrooms"
                    name="bedrooms"
                    label="Bedrooms"
                    value={form.bedrooms}
                    onChange={handleChange}
                    options={Array.from({ length: 10 }, (_, i) => ({
                      value: String(i + 1),
                      label: `${i + 1} bedroom${i + 1 !== 1 ? 's' : ''}`,
                    }))}
                  />
                  <Select
                    id="bathrooms"
                    name="bathrooms"
                    label="Bathrooms"
                    value={form.bathrooms}
                    onChange={handleChange}
                    options={[1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((n) => ({
                      value: String(n),
                      label: `${n} bathroom${n !== 1 ? 's' : ''}`,
                    }))}
                  />
                </div>
                <Input
                  id="sqft"
                  name="sqft"
                  label="Square Footage"
                  type="number"
                  placeholder="1,850"
                  min={100}
                  value={form.sqft}
                  onChange={handleChange}
                  error={errors.sqft}
                />
                <Select
                  id="propertyType"
                  name="propertyType"
                  label="Property Type"
                  value={form.propertyType}
                  onChange={handleChange}
                  options={[
                    { value: 'Single Family', label: 'Single Family' },
                    { value: 'Condo', label: 'Condo' },
                    { value: 'Townhouse', label: 'Townhouse' },
                    { value: 'Multi-Family', label: 'Multi-Family' },
                  ]}
                />
              </div>
            )}

            {/* ── Step 3: Condition ── */}
            {step === 2 && (
              <div className="space-y-5">
                <Select
                  id="condition"
                  name="condition"
                  label="Property Condition"
                  value={form.condition}
                  onChange={handleChange}
                  options={[
                    { value: 'Excellent', label: 'Excellent — like new, recently renovated' },
                    { value: 'Good', label: 'Good — well maintained, minor updates needed' },
                    { value: 'Fair', label: 'Fair — cosmetic updates needed' },
                    { value: 'Needs Work', label: 'Needs Work — significant repairs or updates' },
                  ]}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    id="yearBuilt"
                    name="yearBuilt"
                    label="Year Built (optional)"
                    type="number"
                    placeholder="1998"
                    min={1800}
                    max={new Date().getFullYear()}
                    value={form.yearBuilt}
                    onChange={handleChange}
                  />
                  <Input
                    id="lotSize"
                    name="lotSize"
                    label="Lot Size — acres (optional)"
                    type="number"
                    placeholder="0.25"
                    step="0.01"
                    min={0}
                    value={form.lotSize}
                    onChange={handleChange}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="description" className="block text-sm font-medium text-forest-800">
                    Additional Notes (optional)
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows={4}
                    placeholder="Updated kitchen, new roof 2022, corner lot, great schools nearby…"
                    value={form.description}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 rounded-lg bg-white border border-cream-300 text-forest-900 placeholder-forest-400
                      focus:outline-none focus:ring-2 focus:ring-forest-500 focus:border-transparent
                      transition-all duration-200 font-body text-sm resize-none hover:border-forest-400"
                  />
                </div>
              </div>
            )}

            {/* ── Step 4: Review ── */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs text-forest-400 uppercase tracking-widest font-medium mb-3">
                    Address
                  </p>
                  <div className="bg-cream-50 rounded-xl px-4">
                    <ReviewRow label="Street" value={form.address} />
                    <ReviewRow label="City" value={form.city} />
                    <ReviewRow label="State" value={STATES.find((s) => s.value === form.state)?.label ?? form.state} />
                    <ReviewRow label="ZIP Code" value={form.zipCode} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-forest-400 uppercase tracking-widest font-medium mb-3">
                    Property Details
                  </p>
                  <div className="bg-cream-50 rounded-xl px-4">
                    <ReviewRow label="Bedrooms" value={`${form.bedrooms} bedrooms`} />
                    <ReviewRow label="Bathrooms" value={`${form.bathrooms} bathrooms`} />
                    <ReviewRow label="Square Footage" value={`${Number(form.sqft).toLocaleString()} sqft`} />
                    <ReviewRow label="Property Type" value={form.propertyType} />
                  </div>
                </div>
                <div>
                  <p className="text-xs text-forest-400 uppercase tracking-widest font-medium mb-3">
                    Condition & Extras
                  </p>
                  <div className="bg-cream-50 rounded-xl px-4">
                    <ReviewRow label="Condition" value={form.condition} />
                    {form.yearBuilt && <ReviewRow label="Year Built" value={form.yearBuilt} />}
                    {form.lotSize && <ReviewRow label="Lot Size" value={`${form.lotSize} acres`} />}
                    {form.description && <ReviewRow label="Notes" value={form.description} />}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="px-8 py-5 border-t border-cream-200 bg-cream-50 flex justify-between items-center">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={step === 0}
              className="gap-1.5"
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </Button>

            {step < 3 ? (
              <Button onClick={handleNext} className="gap-1.5">
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                loading={loading}
                className="bg-yellow-400 hover:bg-yellow-500 text-forest-900 border-yellow-500 font-semibold gap-1.5"
              >
                {loading ? 'Saving…' : 'Save Property'}
                {!loading && <CheckCircle className="h-4 w-4" />}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
