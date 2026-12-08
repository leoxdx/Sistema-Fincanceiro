'use client'

import { Loader2 } from 'lucide-react'

interface ProcessingOverlayProps {
  message: string | null
}

export function ProcessingOverlay({ message }: ProcessingOverlayProps) {
  if (!message) return null

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/20 px-4 backdrop-blur-sm"
    >
      <div className="flex items-center gap-3 rounded-full border border-white/90 bg-white/92 px-5 py-3 text-sm font-medium text-[#0b0f17] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_16px_40px_rgba(15,23,42,0.16)] backdrop-blur-xl">
        <Loader2 className="h-4 w-4 animate-spin text-[#0057ff]" aria-hidden="true" />
        <span>{message}</span>
      </div>
    </div>
  )
}
