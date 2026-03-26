'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { Eye, EyeOff, Home } from 'lucide-react'

interface FormErrors {
  email?: string
  password?: string
}

export default function LoginPage() {
  const router = useRouter()
  const { toast } = useToast()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)

  function validate(): FormErrors {
    const errs: FormErrors = {}
    if (!email.trim()) {
      errs.email = 'Email is required.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errs.email = 'Please enter a valid email address.'
    }
    if (!password) errs.password = 'Password is required.'
    return errs
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    setLoading(true)
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        toast('Invalid email or password. Please try again.', 'error')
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
          <p className="font-display text-3xl font-medium text-cream-100 leading-snug mb-4">
            Welcome back.
          </p>
          <p className="text-forest-300 text-sm leading-relaxed max-w-xs">
            Continue where you left off. Your property data and generated documents are waiting for
            you.
          </p>
        </div>

        <div className="relative z-10">
          <div className="bg-forest-800/60 border border-forest-700/50 rounded-xl p-5">
            <p className="text-yellow-400 text-xs font-medium tracking-widest uppercase mb-2">
              Did you know?
            </p>
            <p className="text-cream-200 text-sm leading-relaxed">
              The average FSBO seller on OpenClose saves{' '}
              <strong className="text-yellow-400">$22,000</strong> compared to using a traditional
              listing agent.
            </p>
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
            Sign in to your account
          </h1>
          <p className="text-forest-500 text-sm mb-8">
            Pick up right where you left off.
          </p>

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Input
              id="email"
              name="email"
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="jane@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (errors.email) setErrors((p) => ({ ...p, email: undefined }))
              }}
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
                  autoComplete="current-password"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password) setErrors((p) => ({ ...p, password: undefined }))
                  }}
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

            <Button
              type="submit"
              size="lg"
              loading={loading}
              className="w-full bg-yellow-400 hover:bg-yellow-500 text-forest-900 border-yellow-500 font-semibold mt-2"
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </Button>
          </form>

          <p className="text-sm text-forest-500 text-center mt-6">
            Don&apos;t have an account?{' '}
            <Link
              href="/signup"
              className="text-forest-700 font-medium hover:text-forest-900 underline underline-offset-2"
            >
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
