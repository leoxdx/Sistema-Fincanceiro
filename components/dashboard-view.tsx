'use client'

import { useEffect, useMemo, useState } from 'react'
import { Material, Payment } from '@/lib/types'
import { getMaterialStatus } from '@/lib/materials'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileSpreadsheet,
  Loader2,
  Package,
  Plus,
  Receipt,
  TrendingUp,
  Users
} from 'lucide-react'
import { formatCurrency, formatDate, getPaymentMethodColor, getPaymentMethodLabel } from '@/lib/utils-format'
import { getTodayDateInputValue } from '@/lib/date-utils'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

type DashboardRangeId = 'year' | '7' | '15' | '30' | '60' | '120' | '180' | '365'

interface DashboardSummary {
  totalRevenue: number
  totalExpenses: number
  netProfit: number
  monthlyData: { month: string; receita: number; despesas: number }[]
}

interface DashboardViewProps {
  payments: Payment[]
  materials: Material[]
  onQuickAction: (action: 'payment' | 'expense' | 'inventory' | 'reports') => void
  onProcessing: (message: string, action: () => Promise<void> | void) => Promise<void>
}

const rangeOptions: { value: DashboardRangeId; label: string }[] = [
  { value: 'year', label: 'Ano atual' },
  { value: '30', label: 'Últimos 30 dias' },
  { value: '60', label: 'Últimos 60 dias' },
  { value: '120', label: 'Últimos 120 dias' },
  { value: '180', label: 'Últimos 6 meses' },
  { value: '365', label: 'Último ano' },
  { value: '15', label: 'Últimos 15 dias' },
  { value: '7', label: 'Últimos 7 dias' },
]

const emptySummary: DashboardSummary = {
  totalRevenue: 0,
  totalExpenses: 0,
  netProfit: 0,
  monthlyData: []
}

function toDateInputValue(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getRangeDates(rangeId: DashboardRangeId) {
  const today = new Date()
  if (rangeId === 'year') {
    const year = getTodayDateInputValue(today).slice(0, 4)
    return { start: `${year}-01-01`, end: `${year}-12-31` }
  }
  const days = Number(rangeId)
  const start = new Date(today)
  start.setDate(start.getDate() - (days - 1))
  return { start: toDateInputValue(start), end: toDateInputValue(today) }
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function CustomTooltip({
  active,
  payload,
  label
}: {
  active?: boolean
  payload?: { name: string; value: number; dataKey: string }[]
  label?: string
}) {
  if (!active || !payload?.length) return null
  const rev = payload.find((p) => p.dataKey === 'receita')?.value ?? 0
  const exp = payload.find((p) => p.dataKey === 'despesas')?.value ?? 0

  return (
    <div className="rounded-2xl bg-[#0b0f17] px-3.5 py-2.5 text-xs text-white shadow-xl">
      <p className="mb-1 text-[11px] font-medium text-slate-300">{label}</p>
      <div className="flex items-center justify-between gap-4">
        <span className="text-sky-300">Receita</span>
        <span className="font-semibold tabular-nums">{formatCurrency(rev)}</span>
      </div>
      <div className="mt-0.5 flex items-center justify-between gap-4">
        <span className="text-slate-300">Despesas</span>
        <span className="font-semibold tabular-nums">{formatCurrency(exp)}</span>
      </div>
    </div>
  )
}

export function DashboardView({ payments, materials, onQuickAction, onProcessing }: DashboardViewProps) {
  const [selectedRange, setSelectedRange] = useState<DashboardRangeId>('year')
  const [summary, setSummary] = useState<DashboardSummary>(emptySummary)
  const [loading, setLoading] = useState(true)
  const [alertIndex, setAlertIndex] = useState(0)

  const loadDashboard = async (rangeId: DashboardRangeId) => {
    const { start, end } = getRangeDates(rangeId)
    const response = await fetch(`/api/dashboard?start=${start}&end=${end}`)
    if (!response.ok) throw new Error('Falha ao carregar painel')
    const data = await response.json()
    setSummary(data)
  }

  useEffect(() => {
    const refreshIfVisible = () => {
      if (document.visibilityState === 'visible') {
        loadDashboard(selectedRange).catch((error) => console.error(error))
      }
    }
    window.addEventListener('focus', refreshIfVisible)
    document.addEventListener('visibilitychange', refreshIfVisible)
    const interval = setInterval(refreshIfVisible, 30000)
    return () => {
      window.removeEventListener('focus', refreshIfVisible)
      document.removeEventListener('visibilitychange', refreshIfVisible)
      clearInterval(interval)
    }
  }, [selectedRange])

  useEffect(() => {
    let isMounted = true
    const loadInitialDashboard = async () => {
      setLoading(true)
      try {
        const { start, end } = getRangeDates('year')
        const response = await fetch(`/api/dashboard?start=${start}&end=${end}`)
        if (!response.ok) throw new Error('Falha ao carregar painel')
        const data = await response.json()
        if (isMounted) setSummary(data)
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    loadInitialDashboard().catch((error) => {
      console.error(error)
      if (isMounted) {
        setSummary(emptySummary)
        setLoading(false)
      }
    })
    return () => {
      isMounted = false
    }
  }, [])

  const handleRangeChange = async (rangeId: DashboardRangeId) => {
    setSelectedRange(rangeId)
    await onProcessing('Atualizando visão geral...', async () => {
      await loadDashboard(rangeId)
    }).catch((error) => {
      console.error(error)
      setSummary(emptySummary)
    })
  }

  const lowMaterials = useMemo(
    () => materials.filter((m) => getMaterialStatus(m) !== 'ok'),
    [materials]
  )

  const activeAlert = lowMaterials[alertIndex % Math.max(1, lowMaterials.length)] ?? null
  const recentPayments = useMemo(() => payments.slice(0, 5), [payments])

  const marginPercent = useMemo(() => {
    if (summary.totalRevenue <= 0) return 0
    return Math.max(0, Math.min(100, Math.round((summary.netProfit / summary.totalRevenue) * 100)))
  }, [summary.netProfit, summary.totalRevenue])

  const peakMonthIndex = useMemo(() => {
    let bestIdx = -1
    let bestVal = 0
    summary.monthlyData.forEach((d, idx) => {
      if (d.receita > bestVal) {
        bestVal = d.receita
        bestIdx = idx
      }
    })
    return bestIdx
  }, [summary.monthlyData])

  const tickCount = 30
  const filledTicks = Math.round((marginPercent / 100) * tickCount)
  const paddedLowCount = String(lowMaterials.length).padStart(2, '0')
  const paddedPaymentsCount = String(payments.length).padStart(2, '0')

  return (
    <div className="space-y-5">
      {/* Apple + Scarlet Top Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-[#0b0f17]">Visão Geral</h1>
          <p className="mt-1 text-sm text-slate-600">
            Resumo financeiro, fluxo de caixa e estoque do consultório.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Apple Segmented Control for Quick Periods */}
          <div role="group" aria-label="Atalhos de período" className="apple-segmented hidden items-center rounded-full p-1 md:inline-flex">
            {[
              { id: 'year' as const, label: 'Ano', full: 'Ano atual' },
              { id: '180' as const, label: '6M', full: 'Últimos 6 meses' },
              { id: '30' as const, label: '30d', full: 'Últimos 30 dias' },
              { id: '7' as const, label: '7d', full: 'Últimos 7 dias' },
            ].map((seg) => {
              const active = selectedRange === seg.id
              return (
                <button
                  key={seg.id}
                  type="button"
                  disabled={loading}
                  aria-pressed={active}
                  aria-label={seg.full}
                  onClick={() => handleRangeChange(seg.id)}
                  className={`apple-press rounded-full px-3.5 py-1.5 text-xs font-medium ${
                    active
                      ? 'bg-white text-[#0b0f17] shadow-[0_2px_8px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-[#0b0f17]'
                  }`}
                >
                  {seg.label}
                </button>
              )
            })}
          </div>

          <Select
            value={selectedRange}
            disabled={loading}
            onValueChange={(value) => handleRangeChange(value as DashboardRangeId)}
          >
            <SelectTrigger aria-label="Selecionar período do painel" className="h-10 w-[168px] rounded-full border-white/90 bg-white/92 px-4 text-sm font-medium text-slate-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_14px_rgba(15,23,42,0.04)] backdrop-blur-md">
              <CalendarDays className="mr-1.5 h-4 w-4 text-slate-500" aria-hidden="true" />
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              {rangeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              onClick={() => onQuickAction('payment')}
              className="apple-press h-10 rounded-full bg-[#0b0f17] px-5 text-sm font-medium text-white shadow-[0_8px_22px_-4px_rgba(11,15,23,0.3)] hover:bg-[#1b2335]"
            >
              Novo pagamento
            </Button>
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Lançar despesa"
              onClick={() => onQuickAction('expense')}
              className="apple-press h-10 w-10 rounded-full border-2 border-[#0b0f17] bg-white/90 text-[#0b0f17] backdrop-blur-md hover:bg-white"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
            </Button>
          </div>
        </div>
      </header>

      {/* Top Bento KPI Row (Apple Liquid Glass + Scarlet Layout) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Hero Electric Blue Card */}
        <div className="scarlet-hero-gradient apple-hover apple-fade-up apple-delay-1 rounded-[28px] p-6 text-white lg:col-span-6">
          {/* Translucent decorative cards like Scarlet */}
          <div className="pointer-events-none absolute right-6 bottom-12 hidden sm:flex items-center gap-2 opacity-25">
            <div className="h-20 w-16 rounded-2xl border border-white/70 bg-white/15 backdrop-blur-sm" />
            <div className="h-24 w-16 -translate-y-2 rounded-2xl border border-white/70 bg-white/15 backdrop-blur-sm" />
          </div>

          <div className="relative flex items-center justify-between">
            <span className="text-sm font-medium text-white/95">Lucro líquido no período</span>
            <span className="rounded-full border border-white/25 bg-white/18 px-3 py-1 text-xs font-medium backdrop-blur-md">
              {rangeOptions.find((r) => r.value === selectedRange)?.label}
            </span>
          </div>

          <div className="relative mt-4 flex items-baseline gap-2.5">
            <p className="text-4xl font-light tracking-tight tabular-nums sm:text-[44px]">
              {formatCurrency(summary.netProfit)}
            </p>
            <span className="text-sm font-medium text-white/90">BRL</span>
          </div>

          <div className="relative mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-white/95">
              Receita <span className="font-semibold text-white">{formatCurrency(summary.totalRevenue)}</span> · Despesas{' '}
              <span className="font-semibold text-white">{formatCurrency(summary.totalExpenses)}</span>
            </p>

            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-[3px]" aria-hidden="true">
                {Array.from({ length: tickCount }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-3.5 w-[2px] rounded-full transition-colors ${
                      idx < filledTicks ? 'bg-white' : 'bg-white/30'
                    }`}
                  />
                ))}
              </div>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#0044cc] shadow-sm">
                {marginPercent}% margem
              </span>
            </div>
          </div>
        </div>

        {/* Middle Crisp White Card */}
        <div className="scarlet-card apple-hover apple-fade-up apple-delay-2 flex flex-col justify-between rounded-[28px] p-5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <Users className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span>Recebimentos (mês)</span>
            </div>
            <button
              type="button"
              onClick={() => onQuickAction('payment')}
              aria-label="Ver pacientes"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f4f7fc] text-slate-700 transition-colors hover:bg-[#0b0f17] hover:text-white"
            >
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="my-5">
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-light tracking-tight text-[#0b0f17] tabular-nums">
                {paddedPaymentsCount}
              </span>
              <span className="text-sm text-slate-600">lançamentos</span>
            </div>
            <p className="mt-1 text-xs font-medium text-slate-600">
              Total despesas: <span className="font-semibold text-rose-600">{formatCurrency(summary.totalExpenses)}</span>
            </p>
          </div>

          {/* Segmented dark/light pill progress bar like Scarlet */}
          <div className="grid grid-cols-3 gap-1.5">
            <span className="h-1.5 rounded-full bg-[#0b0f17]" />
            <span className="h-1.5 rounded-full bg-[#0b0f17]" />
            <span className="h-1.5 rounded-full bg-slate-200" />
          </div>
        </div>

        {/* Right Glowing Blue Orb Card */}
        <div className="scarlet-orb-card apple-hover apple-fade-up apple-delay-3 flex flex-col justify-between rounded-[28px] p-5 text-white lg:col-span-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-white/95">
              <Package className="h-4 w-4 text-white/90" />
              <span>Alertas estoque</span>
            </div>
            <button
              type="button"
              onClick={() => onQuickAction('inventory')}
              aria-label="Ir para estoque"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#0b0f17] shadow-sm transition-transform hover:scale-105"
            >
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>

          <div className="my-4">
            <p className="text-5xl font-light tracking-tight tabular-nums">{paddedLowCount}</p>
          </div>

          <p className="text-xs text-white/95">
            {lowMaterials.length > 0
              ? `${lowMaterials.length} ${lowMaterials.length === 1 ? 'material precisa' : 'materiais precisam'} de reposição`
              : `${materials.length} materiais com estoque saudável`}
          </p>
        </div>
      </div>

      {/* Middle Row: Activity Chart + Ice-Blue Approval/Alert Panel */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Main Cash Flow Chart Card */}
        <div className="scarlet-card apple-fade-up apple-delay-2 rounded-[28px] p-6 lg:col-span-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <BarChart3 className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <h2>Fluxo de caixa mensal</h2>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <p className="text-3xl font-medium tracking-tight text-[#0b0f17] tabular-nums">
                  {formatCurrency(summary.totalRevenue)}
                </p>
                <span className="text-xs font-medium text-slate-600">receita gerada</span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0057ff]" aria-hidden="true" />
                Pico receita
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#93c5fd]" aria-hidden="true" />
                Receita
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#cbd5e1]" aria-hidden="true" />
                Despesas
              </span>
            </div>
          </div>

          <div className="mt-6" role="img" aria-label={`Gráfico de fluxo de caixa mensal. Receita total de ${formatCurrency(summary.totalRevenue)} e despesas de ${formatCurrency(summary.totalExpenses)}.`}>
            {loading ? (
              <div role="status" aria-live="polite" className="flex h-[250px] items-center justify-center gap-2 text-sm text-slate-600">
                <Loader2 className="h-5 w-5 animate-spin text-[#0057ff]" aria-hidden="true" />
                Carregando gráfico...
              </div>
            ) : summary.monthlyData.length === 0 ? (
              <div className="flex h-[250px] items-center justify-center text-sm text-slate-600">
                Nenhum dado para o período selecionado.
              </div>
            ) : (
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={summary.monthlyData} margin={{ top: 8, right: 6, left: -16, bottom: 0 }} barGap={4}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#eef2f8" />
                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      stroke="#475569"
                      fontSize={12}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      stroke="#475569"
                      fontSize={12}
                      tickFormatter={(value) => (value >= 1000 ? `${(value / 1000).toFixed(0)}k` : `${value}`)}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(219, 234, 254, 0.28)', radius: 8 }} />
                    <Bar dataKey="receita" name="Receita" radius={[8, 8, 4, 4]} maxBarSize={24}>
                      {summary.monthlyData.map((_, idx) => (
                        <Cell
                          key={`rev-${idx}`}
                          fill={idx === peakMonthIndex ? '#0066ff' : '#bfd8ff'}
                        />
                      ))}
                    </Bar>
                    <Bar dataKey="despesas" name="Despesas" fill="#e2e8f0" radius={[8, 8, 4, 4]} maxBarSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Right Ice-Blue Glass Panel (Apple visionOS tinted glass) */}
        <div className="scarlet-glass-panel apple-fade-up apple-delay-3 flex flex-col justify-between rounded-[28px] p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium text-[#0b0f17]">
              <Clock className="h-4 w-4 text-[#0057ff]" />
              <span>Atenção imediata</span>
            </div>
            {lowMaterials.length > 1 && (
              <div className="flex items-center gap-1">
                <span className="mr-1 text-xs font-medium text-slate-500">
                  {(alertIndex % lowMaterials.length) + 1} de {lowMaterials.length}
                </span>
                <button
                  type="button"
                  aria-label="Alerta anterior"
                  onClick={() => setAlertIndex((i) => (i - 1 + lowMaterials.length) % lowMaterials.length)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-slate-700 shadow-sm hover:bg-slate-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Próximo alerta"
                  onClick={() => setAlertIndex((i) => (i + 1) % lowMaterials.length)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0b0f17] text-white shadow-sm hover:bg-[#1a2234]"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {activeAlert ? (
            <div className="my-4 rounded-[20px] bg-white p-4 shadow-[0_6px_20px_rgba(15,23,42,0.05)]">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#eef4ff] text-[#0057ff]">
                  <Package className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#0b0f17]">{activeAlert.name}</p>
                  <p className="text-xs text-slate-600">{activeAlert.category}</p>
                </div>
              </div>

              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-normal tracking-tight text-[#0b0f17] tabular-nums">
                  {activeAlert.quantity}
                </span>
                <span className="text-sm text-slate-600">
                  {activeAlert.unit} · mín. {activeAlert.minQuantity}
                </span>
              </div>

              <p className="mt-2 rounded-xl bg-[#f4f7fc] px-3 py-2 text-xs text-slate-600">
                {activeAlert.quantity <= 0
                  ? 'Item esgotado — reposição urgente recomendada.'
                  : 'Estoque abaixo do nível mínimo definido.'}
              </p>

              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>Fornecedor</span>
                <span className="font-medium text-[#0b0f17]">{activeAlert.supplier || 'Não informado'}</span>
              </div>
            </div>
          ) : (
            <div className="my-4 rounded-[20px] bg-white p-5 text-center shadow-[0_6px_20px_rgba(15,23,42,0.05)]">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <TrendingUp className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#0b0f17]">Estoque em dia</p>
              <p className="mt-1 text-xs text-slate-500">
                Nenhum material abaixo do nível mínimo no momento.
              </p>
            </div>
          )}

          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                onClick={() => onQuickAction('inventory')}
                className="h-10 rounded-full bg-[#0b0f17] text-xs font-medium text-white hover:bg-[#1a2234]"
              >
                Ver estoque
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onQuickAction('expense')}
                className="h-10 rounded-full border-white bg-white text-xs font-medium text-[#0b0f17] shadow-sm hover:bg-slate-50"
              >
                <Receipt className="mr-1.5 h-3.5 w-3.5" />
                Despesa
              </Button>
            </div>

            <button
              type="button"
              onClick={() => onQuickAction('reports')}
              className="flex w-full items-center justify-center gap-1.5 pt-1 text-xs font-semibold text-[#0044cc] hover:text-[#003299]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              Exportar fechamento mensal
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Payments Card */}
      <div className="scarlet-card apple-fade-up apple-delay-3 rounded-[28px] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-slate-600" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[#0b0f17]">Pagamentos recentes</h2>
            <span className="rounded-full bg-[#eef4ff] px-2.5 py-0.5 text-xs font-medium text-[#0047cc]">
              {payments.length} no mês
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => onQuickAction('payment')}
            className="apple-press h-9 rounded-full border-slate-200/90 bg-white px-4 text-xs font-medium text-[#0b0f17] hover:bg-[#f4f7fc]"
          >
            Ver todos
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>

        <div className="mt-4 space-y-2">
          {recentPayments.length === 0 ? (
            <div className="rounded-2xl bg-[#f7f9fd] p-8 text-center text-sm text-slate-600">
              Nenhum pagamento registrado neste mês.
            </div>
          ) : (
            recentPayments.map((payment) => (
              <div
                key={payment.id}
                className="flex flex-col gap-3 rounded-2xl bg-[#f7f9fd] px-4 py-3 transition-colors hover:bg-[#eef4ff]/70 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-xs font-semibold text-[#0047cc]">
                    {getInitials(payment.patientName)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#0b0f17]">{payment.patientName}</p>
                    <p className="text-xs text-slate-600">
                      {payment.patientCpf || 'CPF não informado'} · {formatDate(payment.date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <Badge className={`${getPaymentMethodColor(payment.method)} rounded-full border-0 px-3 py-1 text-xs font-medium`}>
                    {getPaymentMethodLabel(payment.method)}
                  </Badge>
                  <span className="min-w-[96px] text-right text-sm font-semibold text-[#0b0f17] tabular-nums">
                    {formatCurrency(payment.amount)}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
