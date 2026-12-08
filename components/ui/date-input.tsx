'use client'

import type * as React from 'react'
import { useRef } from 'react'
import { CalendarDays } from 'lucide-react'
import { formatDate } from '@/lib/utils-format'
import { cn } from '@/lib/utils'

interface DateInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  value: string
}

export function DateInput({ className, value, disabled, ...props }: DateInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const openPicker = () => {
    if (disabled) return
    const input = inputRef.current
    input?.focus()
    try {
      if (input?.showPicker) {
        input.showPicker()
        return
      }
    } catch {
      // Alguns navegadores mobile abrem o picker apenas no focus/click.
    }
    input?.click()
  }

  return (
    <div
      onClick={openPicker}
      className={cn(
        'relative flex h-10 w-full min-w-0 cursor-pointer items-center rounded-2xl border border-slate-200/90 bg-[#f4f7fc] px-3.5 text-sm shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] transition-[color,box-shadow,background-color]',
        'focus-within:border-[#0057ff] focus-within:bg-white focus-within:ring-[3px] focus-within:ring-[#0057ff]/20',
        disabled && 'pointer-events-none cursor-not-allowed opacity-50',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn('min-w-0 flex-1 truncate', value ? 'text-[#0b0f17]' : 'text-slate-500')}
      >
        {value ? formatDate(value) : 'dd/mm/aaaa'}
      </span>
      <CalendarDays className="ml-3 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
      <input
        ref={inputRef}
        type="date"
        value={value}
        disabled={disabled}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        {...props}
      />
    </div>
  )
}
