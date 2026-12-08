'use client'

import { cn } from '@/lib/utils'

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'blue' | 'glass'
  showWordmark?: boolean
  wordmarkClassName?: string
  className?: string
}

export function BrandLogo({
  size = 'md',
  variant = 'blue',
  showWordmark = true,
  wordmarkClassName,
  className
}: BrandLogoProps) {
  const dims =
    size === 'sm' ? 'h-8 w-8 rounded-[10px]' : size === 'lg' ? 'h-11 w-11 rounded-[14px]' : 'h-9 w-9 rounded-[11px]'

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          'relative flex shrink-0 items-center justify-center overflow-hidden shadow-[0_6px_18px_-4px_rgba(0,98,255,0.45)]',
          dims,
          variant === 'blue'
            ? 'bg-gradient-to-br from-[#38a5ff] via-[#0062ff] to-[#0036b8] ring-1 ring-inset ring-white/35'
            : 'bg-white/20 backdrop-blur-md ring-1 ring-inset ring-white/40 shadow-[0_4px_14px_rgba(0,0,0,0.12)]'
        )}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background: 'radial-gradient(circle at 28% 20%, rgba(255,255,255,0.65) 0%, transparent 58%)'
          }}
        />
        <svg viewBox="0 0 64 64" fill="none" className="relative h-[68%] w-[68%]" aria-hidden="true">
          <path
            d="M32 10C33.8 23.8 40.2 30.2 54 32C40.2 33.8 33.8 40.2 32 54C30.2 40.2 23.8 33.8 10 32C23.8 30.2 30.2 23.8 32 10Z"
            fill="white"
          />
          <circle cx="48" cy="16" r="3.5" fill="white" fillOpacity="0.88" />
        </svg>
      </div>

      {showWordmark && (
        <span
          className={cn(
            'font-semibold tracking-[-0.03em]',
            size === 'lg' ? 'text-xl' : size === 'sm' ? 'text-[16px]' : 'text-[18px]',
            wordmarkClassName
          )}
        >
          Lumina
        </span>
      )}
    </div>
  )
}
