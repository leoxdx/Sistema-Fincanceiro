'use client'

import { useState, useEffect } from 'react'
import { Expense } from '@/lib/types'
import { getTodayDateInputValue } from '@/lib/date-utils'
import { parseCurrencyAmount, validateTransactionAmount } from '@/lib/amount'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DateInput } from '@/components/ui/date-input'
import { Loader2 } from 'lucide-react'

interface ExpenseModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: { description: string; amount: number; date: string }) => Promise<void>
  initialData?: Expense | null
}

export function ExpenseModal({ isOpen, onClose, onSave, initialData }: ExpenseModalProps) {
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (initialData) {
      setDescription(initialData.description)
      setAmount(initialData.amount.toString())
      setDate(initialData.date)
    } else {
      setDescription('')
      setAmount('')
      setDate(getTodayDateInputValue())
    }
    setErrors({})
  }, [initialData, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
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

      await onSave({
        description,
        amount: parsedAmount,
        date
      })
      onClose()
    } catch {
      // Error toast is handled by the parent action.
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[#0b0f17]">
            {initialData ? 'Editar Despesa' : 'Adicionar Despesa'}
          </DialogTitle>
          <DialogDescription className="text-slate-600">
            {initialData
              ? 'Altere a descrição, o valor ou a data desta despesa.'
              : 'Informe os dados da nova despesa do consultório.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="min-w-0 space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="modal-expense-description" className="text-xs font-semibold text-slate-700">Descrição</Label>
            <Input
              id="modal-expense-description"
              placeholder="Ex: Boleto Dental, Conta de Luz..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'modal-expense-desc-error' : undefined}
              className={`h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white ${errors.description ? 'border-red-500' : ''}`}
            />
            {errors.description && <p id="modal-expense-desc-error" role="alert" className="text-xs font-medium text-red-600">{errors.description}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="modal-expense-amount" className="text-xs font-semibold text-slate-700">Valor (R$)</Label>
            <Input
              id="modal-expense-amount"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'modal-expense-amount-error' : undefined}
              className={`h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white ${errors.amount ? 'border-red-500' : ''}`}
            />
            {errors.amount && <p id="modal-expense-amount-error" role="alert" className="text-xs font-medium text-red-600">{errors.amount}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="modal-expense-date" className="text-xs font-semibold text-slate-700">Data</Label>
            <DateInput
              id="modal-expense-date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'modal-expense-date-error' : undefined}
              className={errors.date ? 'border-red-500' : ''}
            />
            {errors.date && <p id="modal-expense-date-error" role="alert" className="text-xs font-medium text-red-600">{errors.date}</p>}
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="apple-press rounded-full">
              Cancelar
            </Button>
            <Button type="submit" className="apple-press rounded-full bg-[#0b0f17] text-white hover:bg-[#1a2234]" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                'Salvar'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
