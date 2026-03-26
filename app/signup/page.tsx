'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { Eye, EyeOff, Home } from 'lucide-react'

interface FormData {
  name: string
  email: string
  password: string
  confirmPassword: string
}

interface FormErrors {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
}

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {}
  if (!data.name.trim()) errors.name = 'Name is required.'
  if (!data.email.trim()) {
    errors.email = 'Email is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Please enter a valid email address.'
  }
  if (!data.password) {
    errors.password = 'Password is required.'
  } else if (data.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
  }
  if (!data.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (data.password !== data.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }
  return errors
}

export default function SignupPage() {
  const router = useRouter()
  const { toast } = useToast()

  const [form, setForm] = useState<FormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const validation = validate(form)
    if (Object.keys(validation).length > 0) {
      setErrors(validation)
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
      })

      const data = await res.json()
      if (!res.ok) {
        toast(data.error ?? 'Sign-up failed. Please try again.', 'error')
        return
      }

      const result = await signIn('credentials', {
        email: form.email,
        password: form.password,
        redirect: false,
      })

      if (result?.error) {
        toast('Account created — please log in.', 'info')
        router.push('/login')
        return
      }

      router.push('/dashboard')
    } catch {
      toast('An unexpected error occurred. Please try again.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex font-body">
      {/* ── Left decorative panel ── */}
      <div className="hidden lg:flex lg:w-5/12 bg-forest-900 relative overflow-hidden flex-col justify-between p-12">
        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #f9f6ef 1px, transparent 1px), linear-gradient(to bottom, #f9f6ef 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_30%_30%,rgba(77,122,77,0.4),transparent)] pointer-events-none" />

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-cream-100 hover:text-white transition-colors">
            <Home className="h-4 w-4" />
            <span className="font-display text-lg font-semibold">OpenClose</span>
          </Link>
        </div>

        <div className="relative z-10">
          <blockquote className="font-display text-2xl font-medium text-cream-100 leading-snug mb-6">
            &ldquo;I saved $21,400 selling my home through OpenClose. The AI did everything my agent
            would have charged for.&rdquo;
          </blockquote>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-forest-700 flex items-center justify-center text-yellow-400 font-semibold text-sm">
              MR
            </div>
            <div>
              <p className="text-cream-100 text-sm font-medium">Marcus R.</p>
              <p className="text-forest-400 text-xs">Sold in Austin, TX — 18 days on market</p>
            </div>
          </div>
        </div>

        <div className="relative z-10">
          <div className="grid grid-cols-3 gap-4">
            {[
              { value: '$22K', label: 'Avg. saved' },
              { value: '3', label: 'Steps' },
              { value: '5', label: 'States' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="font-display text-2xl font-bold text-yellow-400">{s.value}</div>
                <div className="text-forest-400 text-xs mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right form panel ── */}
      <div className="flex-1 flex flex-col justify-center bg-cream-50 px-6 py-12 sm:px-12 lg:px-16">
        <div className="max-w-md w-full mx-auto">
          {/* Mobile logo */}
          <div className="lg:hidden mb-8">
            <Link href="/" className="font-display text-xl font-semibold text-forest-900">
              OpenClose
            </Link>
          </div>

          <h1 className="font-display text-3xl font-semibold text-forest-900 mb-2">
            Create your account
          </h1>
          <p className="text-forest-500 text-sm mb-8">
            Start saving on commission fees today. Free to get started.
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Input
              id="name"
              name="name"
              label="Full Name"
              type="text"
              autoComplete="name"
              placeholder="Jane Smith"
              value={form.name}
              onChange={handleChange}
              error={errors.name}
            />

            <Input
              id="email"
              name="email"
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="jane@example.com"
              value={form.email}
              onChange={handleChange}
              error={errors.email}
            />

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-medium text-forest-800">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Min. 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  className={`w-full px-4 py-2.5 pr-11 rounded-lg bg-white border text-forest-900 placeholder-forest-400
                    focus:outline-none focus:ring-2 focus:ring-forest-500 focus:border-transparent
                    transition-all duration-200 font-body text-sm
                    ${errors.password ? 'border-red-400 focus:ring-red-400' : 'border-cream-300 hover:border-forest-400'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-400 hover:text-forest-600 transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-forest-800">
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  className={`w-full px-4 py-2.5 pr-11 rounded-lg bg-white border text-forest-900 placeholder-forest-400
                    focus:outline-none focus:ring-2 focus:ring-forest-500 focus:border-transparent
                    transition-all duration-200 font-body text-sm
                    ${errors.confirmPassword ? 'border-red-400 focus:ring-red-400' : 'border-cream-300 hover:border-forest-400'}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-400 hover:text-forest-600 transition-colors"
                  tabIndex={-1}
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-red-600">{errors.confirmPassword}</p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              loading={loading}
              className="w-full bg-yellow-400 hover:bg-yellow-500 text-forest-900 border-yellow-500 font-semibold mt-2"
            >
              {loading ? 'Creating account…' : 'Create Account'}
            </Button>
          </form>

          <p className="text-sm text-forest-500 text-center mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-forest-700 font-medium hover:text-forest-900 underline underline-offset-2">
              Log in
            </Link>
          </p>

          <p className="text-xs text-forest-400 text-center mt-8 leading-relaxed max-w-xs mx-auto">
            By creating an account you agree to our terms of service and privacy policy.
          </p>
        </div>
      </div>
    </div>
  )
}
