'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { BrandLogo } from '@/components/brand-logo'
import { ArrowRight, Loader2, Sparkles } from 'lucide-react'
import { toast } from 'sonner'

const DEMO_EMAIL = 'demo@demo.com'
const DEMO_PASSWORD = 'demo123'

interface LoginFormProps {
  onLogin: () => void
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  const authenticate = async (loginEmail: string, loginPassword: string) => {
    setLoading(true)
    setErrors({})

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        setErrors({ password: errorData.message || 'Credenciais inválidas' })
        return
      }

      onLogin()
    } catch (error) {
      console.error(error)
      toast.error('Erro ao conectar ao servidor de autenticação.')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const newErrors: { email?: string; password?: string } = {}

    if (!email) newErrors.email = 'E-mail é obrigatório'
    if (!password) newErrors.password = 'Senha é obrigatória'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    await authenticate(email, password)
  }

  const handleDemoLogin = async () => {
    setEmail(DEMO_EMAIL)
    setPassword(DEMO_PASSWORD)
    await authenticate(DEMO_EMAIL, DEMO_PASSWORD)
  }

  return (
    <main className="scarlet-canvas min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="apple-fade-up w-full max-w-[440px] scarlet-card rounded-[30px] p-3 sm:p-3.5">
        {/* Luminous Apple Liquid-Glass Hero Banner */}
        <div className="scarlet-hero-gradient rounded-[24px] p-6 text-white">
          <div className="pointer-events-none absolute -right-5 -bottom-5 flex gap-2 opacity-22">
            <div className="h-24 w-16 rounded-2xl border border-white/60 bg-white/15 backdrop-blur-sm" />
            <div className="h-24 w-16 -translate-y-3 rounded-2xl border border-white/60 bg-white/15 backdrop-blur-sm" />
          </div>

          <div className="relative flex items-center justify-between">
            <BrandLogo size="sm" variant="glass" wordmarkClassName="text-white" />
            <span className="rounded-full border border-white/25 bg-white/18 px-3 py-1 text-[11px] font-medium backdrop-blur-md">
              Demo Interativa
            </span>
          </div>

          <div className="relative mt-6">
            <h1 className="text-[26px] font-semibold tracking-[-0.03em] leading-tight">
              Clareza total nas finanças da clínica
            </h1>
            <p className="mt-1.5 text-sm text-white/95">
              Receitas, despesas, estoque e fechamento Excel em uma interface fluida.
            </p>
          </div>
        </div>

        {/* Form Area */}
        <div className="px-3 pt-6 pb-3 sm:px-4">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-semibold text-slate-700">
                E-mail
              </Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="demo@demo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'email-error' : undefined}
                className={`h-11 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-4 text-sm shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] transition-all focus-visible:bg-white focus-visible:ring-[#0057ff] ${
                  errors.email ? 'border-red-500 focus-visible:ring-red-500' : ''
                }`}
              />
              {errors.email && (
                <p id="email-error" role="alert" className="text-xs font-medium text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs font-semibold text-slate-700">
                Senha
              </Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'password-error' : undefined}
                className={`h-11 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-4 text-sm shadow-[inset_0_1px_2px_rgba(15,23,42,0.03)] transition-all focus-visible:bg-white focus-visible:ring-[#0057ff] ${
                  errors.password ? 'border-red-500 focus-visible:ring-red-500' : ''
                }`}
              />
              {errors.password && (
                <p id="password-error" role="alert" className="text-xs font-medium text-red-600">
                  {errors.password}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="apple-press h-11 w-full rounded-full bg-[#0b0f17] text-sm font-medium text-white shadow-[0_8px_22px_-4px_rgba(11,15,23,0.32)] hover:bg-[#1a2234]"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                <>
                  Entrar
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200/70" />
              </div>
              <div className="relative flex justify-center text-[11px] font-medium uppercase tracking-wider">
                <span className="bg-white/95 px-3 text-slate-500">acesso instantâneo</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleDemoLogin}
              disabled={loading}
              className="apple-press h-11 w-full rounded-full border-[#93c5fd] bg-gradient-to-b from-[#f3f8ff] to-[#e6f0ff] text-sm font-medium text-[#0047cc] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_4px_12px_rgba(0,87,255,0.08)] hover:border-[#60a5fa] hover:from-[#eaf3ff] hover:to-[#dbeafe] hover:text-[#0038a8]"
            >
              <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
              Entrar como Demo
            </Button>
            <p className="text-center text-xs text-slate-600">
              {DEMO_EMAIL} · {DEMO_PASSWORD}
            </p>
          </form>
        </div>
      </div>
    </main>
  )
}
