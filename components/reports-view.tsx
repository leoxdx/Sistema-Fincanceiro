'use client'

import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Expense, Payment } from '@/lib/types'
import { formatCurrency } from '@/lib/utils-format'
import { getTodayDateInputValue } from '@/lib/date-utils'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Download, FileSpreadsheet, Banknote, CreditCard, Loader2, TrendingDown, DollarSign } from 'lucide-react'
import { toast } from 'sonner'

const months = [
  { value: '01', label: 'Janeiro' },
  { value: '02', label: 'Fevereiro' },
  { value: '03', label: 'Março' },
  { value: '04', label: 'Abril' },
  { value: '05', label: 'Maio' },
  { value: '06', label: 'Junho' },
  { value: '07', label: 'Julho' },
  { value: '08', label: 'Agosto' },
  { value: '09', label: 'Setembro' },
  { value: '10', label: 'Outubro' },
  { value: '11', label: 'Novembro' },
  { value: '12', label: 'Dezembro' },
]

const startYear = 2026
const todayParts = getTodayDateInputValue().split('-')
const currentYear = Number(todayParts[0])
const years = Array.from(
  { length: Math.max(currentYear + 3, startYear + 3) - startYear + 1 },
  (_, i) => String(startYear + i)
)

export function ReportsView() {
  const [selectedMonth, setSelectedMonth] = useState(todayParts[1])
  const [selectedYear, setSelectedYear] = useState(todayParts[0])
  const [payments, setPayments] = useState<Payment[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [summaryLoading, setSummaryLoading] = useState(true)
  const [loadingType, setLoadingType] = useState<'full' | 'no-cash' | null>(null)

  useEffect(() => {
    let isMounted = true

    const loadSummary = async () => {
      setSummaryLoading(true)
      try {
        const [paymentsRes, expensesRes] = await Promise.all([
          fetch(`/api/payments?month=${selectedMonth}&year=${selectedYear}`),
          fetch(`/api/expenses?month=${selectedMonth}&year=${selectedYear}`)
        ])

        if (!paymentsRes.ok || !expensesRes.ok) {
          throw new Error('Falha ao carregar resumo do relatório')
        }

        const [paymentsData, expensesData] = await Promise.all([
          paymentsRes.json(),
          expensesRes.json()
        ])

        if (isMounted) {
          setPayments(paymentsData)
          setExpenses(expensesData)
        }
      } catch (error) {
        console.error(error)
        toast.error('Erro ao carregar o resumo do relatório.')
        if (isMounted) {
          setPayments([])
          setExpenses([])
        }
      } finally {
        if (isMounted) setSummaryLoading(false)
      }
    }

    loadSummary()
    return () => {
      isMounted = false
    }
  }, [selectedMonth, selectedYear])

  const summary = useMemo(() => {
    const totalRevenue = payments.reduce((sum, payment) => sum + payment.amount, 0)
    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0)
    const noCashRevenue = payments
      .filter((payment) => payment.method !== 'cash')
      .reduce((sum, payment) => sum + payment.amount, 0)

    return {
      totalRevenue,
      totalExpenses,
      totalProfit: totalRevenue - totalExpenses,
      noCashRevenue,
      noCashProfit: noCashRevenue - totalExpenses
    }
  }, [payments, expenses])

  const downloadFile = async (response: Response, filename: string) => {
    const blob = await response.blob()
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const exportReport = async (excludeCash: boolean) => {
    const response = await fetch('/api/reports/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        month: selectedMonth,
        year: selectedYear,
        excludeCash,
        format: 'xlsx'
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.message || 'Erro ao gerar relatório')
    }

    const disposition = response.headers.get('content-disposition')
    const filename = disposition?.match(/filename="(.+)"/)?.[1] ?? `relatorio-${selectedYear}-${selectedMonth}.xlsx`
    await downloadFile(response, filename)
  }

  const handleExportFull = async () => {
    setLoadingType('full')
    try {
      await exportReport(false)
      toast.success('Relatório exportado com sucesso!')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao exportar relatório completo.')
    } finally {
      setLoadingType(null)
    }
  }

  const handleExportNoCash = async () => {
    setLoadingType('no-cash')
    try {
      await exportReport(true)
      toast.success('Relatório exportado com sucesso!')
    } catch (error) {
      console.error(error)
      toast.error('Erro ao exportar relatório sem dinheiro.')
    } finally {
      setLoadingType(null)
    }
  }

  const monthName = months.find((m) => m.value === selectedMonth)?.label

  return (
    <div className="space-y-5">
      {/* Period Selector Card */}
      <div className="scarlet-card rounded-[26px] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-[#0b0f17]">Fechamento mensal</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Selecione a competência para conferir o resumo e baixar a planilha Excel.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:w-80">
            <div className="space-y-1.5">
              <Label htmlFor="report-month" className="text-xs font-semibold text-slate-700">Mês</Label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger id="report-month" aria-label="Selecionar mês do relatório" className="h-10 w-full rounded-full border-slate-200/90 bg-[#f4f7fc] px-4">
                  <SelectValue placeholder="Mês" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="report-year" className="text-xs font-semibold text-slate-700">Ano</Label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger id="report-year" aria-label="Selecionar ano do relatório" className="h-10 w-full rounded-full border-slate-200/90 bg-[#f4f7fc] px-4">
                  <SelectValue placeholder="Ano" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {years.map((year) => (
                    <SelectItem key={year} value={year}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Bento Pair */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className="scarlet-card rounded-[26px] p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#0b0f17]">Resumo Total de {monthName}</h3>
            <span className="rounded-full bg-[#eef4ff] px-3 py-1 text-xs font-medium text-[#0057ff]">
              {payments.length} pag. · {expenses.length} desp.
            </span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SummaryMetric
              icon={<Banknote className="h-4 w-4 text-[#0057ff]" />}
              label="Faturamento"
              value={summary.totalRevenue}
              colorClass="text-[#0b0f17]"
              loading={summaryLoading}
            />
            <SummaryMetric
              icon={<TrendingDown className="h-4 w-4 text-rose-500" />}
              label="Despesas"
              value={summary.totalExpenses}
              colorClass="text-rose-500"
              loading={summaryLoading}
            />
            <SummaryMetric
              icon={<DollarSign className="h-4 w-4 text-emerald-600" />}
              label="Lucro"
              value={summary.totalProfit}
              colorClass={summary.totalProfit >= 0 ? 'text-emerald-600' : 'text-rose-500'}
              loading={summaryLoading}
            />
          </div>
        </div>

        <div className="scarlet-glass-panel rounded-[26px] p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-[#0b0f17]">Resumo Sem Dinheiro</h3>
            <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-slate-600">
              Pix · Cartão · Boleto
            </span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <SummaryMetric
              icon={<CreditCard className="h-4 w-4 text-[#0057ff]" />}
              label="Faturamento"
              value={summary.noCashRevenue}
              colorClass="text-[#0b0f17]"
              loading={summaryLoading}
              whiteBg
            />
            <SummaryMetric
              icon={<TrendingDown className="h-4 w-4 text-rose-500" />}
              label="Despesas"
              value={summary.totalExpenses}
              colorClass="text-rose-500"
              loading={summaryLoading}
              whiteBg
            />
            <SummaryMetric
              icon={<DollarSign className="h-4 w-4 text-emerald-600" />}
              label="Lucro"
              value={summary.noCashProfit}
              colorClass={summary.noCashProfit >= 0 ? 'text-emerald-600' : 'text-rose-500'}
              loading={summaryLoading}
              whiteBg
            />
          </div>
        </div>
      </div>

      {/* Export Action Cards (clean semantic structure, no nested interactive elements) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="scarlet-card apple-hover rounded-[26px] p-6">
          <div className="flex items-start gap-4">
            <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eef4ff] text-[#0047cc]">
              <FileSpreadsheet className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-[#0b0f17]">Exportar Relatório Completo</h3>
              <p className="mt-1 text-sm text-slate-600">
                Planilha `.xlsx` com abas de faturamento, despesas e resumo de lucro do mês.
              </p>
              <Button
                type="button"
                className="apple-press mt-4 h-10 w-full rounded-full bg-[#0b0f17] text-sm font-medium text-white hover:bg-[#1a2234]"
                disabled={loadingType !== null}
                onClick={handleExportFull}
              >
                {loadingType === 'full' ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                    Gerando...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" aria-hidden="true" />
                    Baixar XLSX Completo
                  </>
                )}
              </Button>
            </div>
          </div>
        </section>

        <section className="scarlet-card apple-hover rounded-[26px] p-6">
          <div className="flex items-start gap-4">
            <div aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#dbeafe] text-[#0047cc]">
              <CreditCard className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-[#0b0f17]">Exportar Sem Dinheiro</h3>
              <p className="mt-1 text-sm text-slate-600">
                Planilha `.xlsx` apenas com recebimentos bancários (Pix, cartão e boleto), despesas e resumo.
              </p>
              <Button
                type="button"
                className="apple-press mt-4 h-10 w-full rounded-full bg-[#004ecc] text-sm font-medium text-white shadow-[0_6px_18px_rgba(0,78,204,0.28)] hover:bg-[#003ea6]"
                disabled={loadingType !== null}
                onClick={handleExportNoCash}
              >
                {loadingType === 'no-cash' ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                    Gerando...
                  </>
                ) : (
                  <>
                    <Download className="mr-2 h-4 w-4" aria-hidden="true" />
                    Baixar XLSX Sem Dinheiro
                  </>
                )}
              </Button>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function SummaryMetric({
  icon,
  label,
  value,
  colorClass,
  loading,
  whiteBg = false
}: {
  icon: ReactNode
  label: string
  value: number
  colorClass: string
  loading: boolean
  whiteBg?: boolean
}) {
  return (
    <div className={`rounded-2xl p-4 ${whiteBg ? 'bg-white shadow-sm' : 'bg-[#f7f9fd]'}`}>
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
        {icon}
        {label}
      </div>
      <div className={`mt-2 break-words text-lg font-semibold tabular-nums ${colorClass}`}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin text-slate-600" /> : formatCurrency(value)}
      </div>
    </div>
  )
}
