'use client'
import { cn } from '@/lib/utils'
import { forwardRef } from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  className,
  label,
  error,
  hint,
  id,
  ...props
}, ref) => {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-forest-800">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        className={cn(
          'w-full px-4 py-2.5 rounded-lg bg-white border text-forest-900 placeholder-forest-400',
          'focus:outline-none focus:ring-2 focus:ring-forest-500 focus:border-transparent',
          'transition-all duration-200 font-body text-sm',
          error ? 'border-red-400 focus:ring-red-400' : 'border-cream-300 hover:border-forest-400',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      {hint && !error && <p className="text-xs text-forest-500">{hint}</p>}
    </div>
  )
})

Input.displayName = 'Input'
