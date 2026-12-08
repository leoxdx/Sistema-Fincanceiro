'use client'

import { useState } from 'react'
import { Expense } from '@/lib/types'
import { parseCurrencyAmount, validateTransactionAmount } from '@/lib/amount'
import { getTodayDateInputValue } from '@/lib/date-utils'
import { formatCurrency, formatDate } from '@/lib/utils-format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DateInput } from '@/components/ui/date-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Loader2, Save, Pencil, Trash2, Receipt } from 'lucide-react'
import { ExpenseModal } from './expense-modal'

interface ExpensesViewProps {
  expenses: Expense[]
  onAddExpense: (expense: Omit<Expense, 'id'>) => Promise<void>
  onEditExpense: (expense: Expense) => Promise<void>
  onDeleteExpense: (id: string) => Promise<void>
  onFilterChange: (month: string, year: string) => Promise<void>
}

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
const years = Array.from({ length: 4 }, (_, i) => String(startYear + i))
const todayParts = getTodayDateInputValue().split('-')

export function ExpensesView({ expenses, onAddExpense, onEditExpense, onDeleteExpense, onFilterChange }: ExpensesViewProps) {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(getTodayDateInputValue())
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [filterLoading, setFilterLoading] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState(todayParts[1])
  const [selectedYear, setSelectedYear] = useState(todayParts[0])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    const newErrors: Record<string, string> = {}

    if (!description.trim()) newErrors.description = 'Descrição é obrigatória'
    if (!amount.trim()) newErrors.amount = 'Valor é obrigatório'
    else {
      const amountError = validateTransactionAmount(amount)
      if (amountError) newErrors.amount = amountError
    }
    if (!date) newErrors.date = 'Data é obrigatória'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setLoading(true)
    try {
      const parsedAmount = parseCurrencyAmount(amount)
      if (parsedAmount === null) return

      await onAddExpense({ description, amount: parsedAmount, date })
      setDescription('')
      setAmount('')
      setDate(getTodayDateInputValue())
      setErrors({})
    } catch {
      // Error toast handled by parent
    } finally {
      setLoading(false)
    }
  }

  const handleModalSave = async (data: { description: string; amount: number; date: string }) => {
    if (editingExpense) {
      await onEditExpense({ ...editingExpense, ...data })
    } else {
      await onAddExpense(data)
    }
    setIsModalOpen(false)
  }

  const handleFilterChange = async (month: string, year: string) => {
    setFilterLoading(true)
    try {
      await onFilterChange(month, year)
      setSelectedMonth(month)
      setSelectedYear(year)
    } finally {
      setFilterLoading(false)
    }
  }

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense)
    setIsModalOpen(true)
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setEditingExpense(null)
  }

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0)

  return (
    <div className="space-y-5">
      {/* Top Bento Summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="scarlet-hero-gradient relative overflow-hidden rounded-[26px] p-6 text-white shadow-[0_12px_32px_rgba(0,87,255,0.2)] lg:col-span-7">
          <p className="text-sm font-medium text-white/85">Total de despesas no período</p>
          <p className="mt-2 text-4xl font-light tracking-tight tabular-nums">
            {formatCurrency(totalExpenses)}
          </p>
          <p className="mt-4 text-xs text-white/85">
            {expenses.length} {expenses.length === 1 ? 'despesa lançada' : 'despesas lançadas'} em{' '}
            {months.find((m) => m.value === selectedMonth)?.label}/{selectedYear}
          </p>
        </div>

        <div className="scarlet-card flex flex-col justify-between rounded-[26px] p-5 lg:col-span-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="expenses-month" className="text-xs font-semibold text-slate-700">Mês</Label>
              <Select value={selectedMonth} disabled={filterLoading} onValueChange={(month) => handleFilterChange(month, selectedYear)}>
                <SelectTrigger id="expenses-month" aria-label="Selecionar mês das despesas" className="h-10 w-full rounded-full border-slate-200/90 bg-[#f4f7fc] px-4">
                  <SelectValue placeholder="Selecione o mês" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {months.map((month) => (
                    <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="expenses-year" className="text-xs font-semibold text-slate-700">Ano</Label>
              <Select value={selectedYear} disabled={filterLoading} onValueChange={(year) => handleFilterChange(selectedMonth, year)}>
                <SelectTrigger id="expenses-year" aria-label="Selecionar ano das despesas" className="h-10 w-full rounded-full border-slate-200/90 bg-[#f4f7fc] px-4">
                  <SelectValue placeholder="Selecione o ano" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {years.map((year) => (
                    <SelectItem key={year} value={year}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {filterLoading ? (
            <div role="status" aria-live="polite" className="mt-3 flex items-center gap-2 rounded-full bg-blue-50 px-3.5 py-1.5 text-xs font-medium text-[#0047cc]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Atualizando dados...
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-600">
              Visualize ou adicione despesas fixas e variáveis do consultório.
            </p>
          )}
        </div>
      </div>

      {/* Add Expense Card */}
      <div className="scarlet-card rounded-[26px] p-6">
        <div className="mb-4 flex items-center gap-2">
          <Receipt className="h-4 w-4 text-slate-600" />
          <h2 className="text-base font-semibold text-[#0b0f17]">Lançar nova despesa</h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
            <div className="space-y-1.5 md:col-span-5">
              <Label htmlFor="description" className="text-xs font-semibold text-slate-700">
                Prestador do serviço / Descrição
              </Label>
              <Input
                id="description"
                placeholder="Ex: Aluguel, Fornecedor Dental, Energia"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? 'expense-desc-error' : undefined}
                className={`h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-4 text-sm focus-visible:bg-white focus-visible:ring-[#0057ff] ${errors.description ? 'border-red-500' : ''}`}
              />
              {errors.description && <p id="expense-desc-error" role="alert" className="text-xs font-medium text-red-600">{errors.description}</p>}
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="expenseAmount" className="text-xs font-semibold text-slate-700">Valor (R$)</Label>
              <Input
                id="expenseAmount"
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                aria-invalid={Boolean(errors.amount)}
                aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
                className={`h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-4 text-sm focus-visible:bg-white focus-visible:ring-[#0057ff] ${errors.amount ? 'border-red-500' : ''}`}
              />
              {errors.amount && <p id="expense-amount-error" role="alert" className="text-xs font-medium text-red-600">{errors.amount}</p>}
            </div>

            <div className="space-y-1.5 md:col-span-3">
              <Label htmlFor="expenseDate" className="text-xs font-semibold text-slate-700">Data</Label>
              <DateInput
                id="expenseDate"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={errors.date ? 'expense-date-error' : undefined}
                className={errors.date ? 'border-red-500' : ''}
              />
              {errors.date && <p id="expense-date-error" role="alert" className="text-xs font-medium text-red-600">{errors.date}</p>}
            </div>

            <div className="md:col-span-2">
              <Button
                type="submit"
                className="h-10 w-full rounded-full bg-[#0b0f17] text-sm font-medium text-white shadow-[0_6px_18px_rgba(11,15,23,0.16)] hover:bg-[#1a2234]"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="mr-1.5 h-4 w-4" />
                    Salvar
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>

      {/* Expenses List Card */}
      <div className="scarlet-card relative rounded-[26px] p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-[#0b0f17]">Despesas do período</h2>
            <span className="rounded-full bg-[#f1f5fb] px-2.5 py-0.5 text-xs font-medium text-slate-500">
              {expenses.length}
            </span>
          </div>
        </div>

        {/* Mobile */}
        <div className={`mt-4 space-y-2.5 md:hidden ${filterLoading ? 'opacity-55' : ''}`}>
          {filterLoading ? (
            <div className="rounded-2xl bg-[#f7f9fd] p-6 text-center text-sm text-slate-600">
              Carregando despesas...
            </div>
          ) : expenses.length === 0 ? (
            <div className="rounded-2xl bg-[#f7f9fd] p-6 text-center text-sm text-slate-600">
              Nenhuma despesa neste período
            </div>
          ) : (
            expenses.map((expense) => (
              <div key={expense.id} className="flex items-center justify-between gap-3 rounded-2xl bg-[#f7f9fd] p-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#0b0f17]">{expense.description}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{formatDate(expense.date)}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold text-rose-500 tabular-nums">{formatCurrency(expense.amount)}</p>
                  <div className="mt-1.5 flex justify-end gap-1">
                    <Button variant="ghost" size="icon" aria-label={`Editar despesa ${expense.description}`} onClick={() => handleEdit(expense)} className="h-8 w-8 rounded-full text-slate-600 hover:bg-[#eef4ff] hover:text-[#0047cc]">
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="icon" aria-label={`Excluir despesa ${expense.description}`} onClick={() => setDeleteId(expense.id)} className="h-8 w-8 rounded-full text-slate-600 hover:bg-red-50 hover:text-red-600">
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop */}
        <div className={`mt-4 hidden overflow-hidden rounded-2xl border border-slate-100 md:block ${filterLoading ? 'opacity-55' : ''}`}>
          <Table>
            <TableHeader>
              <TableRow className="border-slate-100 bg-[#f7f9fd] hover:bg-[#f7f9fd]">
                <TableHead className="text-xs font-semibold text-slate-600">Descrição</TableHead>
                <TableHead className="text-xs font-semibold text-slate-600">Valor</TableHead>
                <TableHead className="text-xs font-semibold text-slate-600">Data</TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-600">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filterLoading ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#0066ff]" />
                  </TableCell>
                </TableRow>
              ) : expenses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-sm text-slate-600">
                    Nenhuma despesa neste período
                  </TableCell>
                </TableRow>
              ) : (
                expenses.map((expense) => (
                  <TableRow key={expense.id} className="border-slate-100/80 transition-colors hover:bg-[#f7faff]">
                    <TableCell className="font-medium text-[#0b0f17]">{expense.description}</TableCell>
                    <TableCell className="font-semibold text-rose-500 tabular-nums">{formatCurrency(expense.amount)}</TableCell>
                    <TableCell className="text-sm text-slate-500">{formatDate(expense.date)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button variant="ghost" size="icon" aria-label={`Editar despesa ${expense.description}`} onClick={() => handleEdit(expense)} className="h-8 w-8 rounded-full text-slate-600 hover:bg-[#eef4ff] hover:text-[#0047cc]">
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label={`Excluir despesa ${expense.description}`} onClick={() => setDeleteId(expense.id)} className="h-8 w-8 rounded-full text-slate-600 hover:bg-red-50 hover:text-red-600">
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <ExpenseModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={handleModalSave}
        initialData={editingExpense}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="rounded-[24px]">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta despesa? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                try {
                  if (deleteId) await onDeleteExpense(deleteId)
                  setDeleteId(null)
                } catch {
                  // Error toast handled by parent
                }
              }}
              className="rounded-full bg-red-500 hover:bg-red-600"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
