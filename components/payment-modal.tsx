'use client'

import { useState, useEffect, useRef } from 'react'
import { PaymentMethod, Payment, Patient } from '@/lib/types'
import { getTodayDateInputValue } from '@/lib/date-utils'
import { parseCurrencyAmount, validateTransactionAmount } from '@/lib/amount'
import { formatCPF, validateCPF } from '@/lib/utils-format'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { DateInput } from '@/components/ui/date-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2 } from 'lucide-react'

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: { patientName: string; patientCpf: string; amount: number; method: PaymentMethod; date: string }) => Promise<void>
  initialData?: Payment | null
}

export function PaymentModal({ isOpen, onClose, onSave, initialData }: PaymentModalProps) {
  const [name, setName] = useState('')
  const [cpf, setCpf] = useState('')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('pix')
  const [date, setDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [suggestions, setSuggestions] = useState<Patient[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  // Evita reabrir a lista logo após selecionar uma sugestão ou ao abrir em modo edição.
  const skipSearchRef = useRef(false)

  useEffect(() => {
    skipSearchRef.current = true
    setSuggestions([])
    setShowSuggestions(false)
    if (initialData) {
      setName(initialData.patientName)
      setCpf(initialData.patientCpf)
      setAmount(initialData.amount.toString())
      setMethod(initialData.method)
      setDate(initialData.date)
    } else {
      setName('')
      setCpf('')
      setAmount('')
      setMethod('pix')
      setDate(getTodayDateInputValue())
    }
    setErrors({})
  }, [initialData, isOpen])

  useEffect(() => {
    if (!isOpen) return
    if (skipSearchRef.current) return

    const query = name.trim()
    if (query.length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/patients/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal
        })
        if (!res.ok) return
        const data: Patient[] = await res.json()
        setSuggestions(data)
        setShowSuggestions(data.length > 0)
      } catch {
        // Busca abortada ou falha de rede: apenas não mostra sugestões.
      }
    }, 300)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [name, isOpen])

  const handleNameChange = (value: string) => {
    skipSearchRef.current = false
    setName(value)
  }

  const handleSelectPatient = (patient: Patient) => {
    skipSearchRef.current = true
    setName(patient.name)
    setCpf(patient.cpf ? formatCPF(patient.cpf) : '')
    setSuggestions([])
    setShowSuggestions(false)
  }

  const handleCpfChange = (value: string) => {
    const cleaned = value.replace(/\D/g, '')
    if (cleaned.length <= 11) {
      setCpf(formatCPF(cleaned))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const newErrors: Record<string, string> = {}

    if (!name.trim()) newErrors.name = 'Nome é obrigatório'
    if (cpf.trim() && !validateCPF(cpf)) newErrors.cpf = 'CPF inválido'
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
        patientName: name,
        patientCpf: cpf,
        amount: parsedAmount,
        method,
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
            {initialData ? 'Editar Pagamento' : 'Adicionar Pagamento'}
          </DialogTitle>
          <DialogDescription className="text-slate-600">
            {initialData
              ? 'Atualize os dados do recebimento deste paciente.'
              : 'Registre um novo pagamento de paciente no caixa da clínica.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="min-w-0 space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-xs font-semibold text-slate-700">Nome Completo</Label>
            <div className="relative">
              <Input
                id="name"
                placeholder="Nome do paciente"
                value={name}
                autoComplete="off"
                role="combobox"
                aria-expanded={showSuggestions}
                aria-autocomplete="list"
                aria-controls="patient-suggestions-list"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'payment-name-error' : undefined}
                onChange={(e) => handleNameChange(e.target.value)}
                onFocus={() => setShowSuggestions(suggestions.length > 0)}
                onBlur={() => setShowSuggestions(false)}
                className={`h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white ${errors.name ? 'border-red-500' : ''}`}
              />
              {showSuggestions && (
                <ul
                  id="patient-suggestions-list"
                  role="listbox"
                  aria-label="Pacientes sugeridos"
                  className="absolute z-50 mt-1.5 max-h-52 w-full overflow-y-auto rounded-2xl border border-slate-200/90 bg-white/98 p-1 shadow-xl backdrop-blur-xl"
                >
                  {suggestions.map((patient) => (
                    <li key={patient.id} role="option" aria-selected={false}>
                      <button
                        type="button"
                        className="flex w-full flex-col items-start rounded-xl px-3 py-2 text-left hover:bg-[#eef4ff]"
                        onMouseDown={(e) => {
                          e.preventDefault()
                          handleSelectPatient(patient)
                        }}
                      >
                        <span className="text-sm font-medium text-[#0b0f17]">{patient.name}</span>
                        <span className="text-xs text-slate-600">
                          {patient.cpf ? formatCPF(patient.cpf) : 'Sem CPF cadastrado'}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {errors.name && <p id="payment-name-error" role="alert" className="text-xs font-medium text-red-600">{errors.name}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cpf" className="text-xs font-semibold text-slate-700">CPF</Label>
            <Input
              id="cpf"
              placeholder="Opcional"
              value={cpf}
              onChange={(e) => handleCpfChange(e.target.value)}
              aria-invalid={Boolean(errors.cpf)}
              aria-describedby={errors.cpf ? 'payment-cpf-error' : undefined}
              className={`h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white ${errors.cpf ? 'border-red-500' : ''}`}
            />
            {errors.cpf && <p id="payment-cpf-error" role="alert" className="text-xs font-medium text-red-600">{errors.cpf}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="amount" className="text-xs font-semibold text-slate-700">Valor (R$)</Label>
            <Input
              id="amount"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'payment-amount-error' : undefined}
              className={`h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white ${errors.amount ? 'border-red-500' : ''}`}
            />
            {errors.amount && <p id="payment-amount-error" role="alert" className="text-xs font-medium text-red-600">{errors.amount}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="method" className="text-xs font-semibold text-slate-700">Método de Pagamento</Label>
            <Select value={method} onValueChange={(value: PaymentMethod) => setMethod(value)}>
              <SelectTrigger id="method" aria-label="Selecionar método de pagamento" className="h-10 w-full rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5">
                <SelectValue placeholder="Selecione o método" />
              </SelectTrigger>
              <SelectContent className="rounded-2xl">
                <SelectItem value="pix">Pix</SelectItem>
                <SelectItem value="credit">Cartão de Crédito</SelectItem>
                <SelectItem value="debit">Cartão de Débito</SelectItem>
                <SelectItem value="boleto">Boleto</SelectItem>
                <SelectItem value="cash">Dinheiro</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="date" className="text-xs font-semibold text-slate-700">Data do Pagamento</Label>
            <DateInput
              id="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'payment-date-error' : undefined}
              className={errors.date ? 'border-red-500' : ''}
            />
            {errors.date && <p id="payment-date-error" role="alert" className="text-xs font-medium text-red-600">{errors.date}</p>}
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
