import { cn } from '@/lib/utils'

interface CardProps {
  className?: string
  children: React.ReactNode
}

export function Card({ className, children }: CardProps) {
  return (
    <div className={cn('bg-white rounded-xl border border-cream-200 shadow-sm', className)}>
      {children}
    </div>
  )
}

export function CardHeader({ className, children }: CardProps) {
  return <div className={cn('px-6 py-5 border-b border-cream-200', className)}>{children}</div>
}

export function CardBody({ className, children }: CardProps) {
  return <div className={cn('px-6 py-5', className)}>{children}</div>
}

export function CardFooter({ className, children }: CardProps) {
  return <div className={cn('px-6 py-4 border-t border-cream-200 bg-cream-50 rounded-b-xl', className)}>{children}</div>
}
