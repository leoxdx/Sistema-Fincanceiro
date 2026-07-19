'use client'

import { useState, useEffect, useRef } from 'react'
import { PaymentMethod, Payment, Patient } from '@/lib/types'
import { getTodayDateInputValue } from '@/lib/date-utils'
import { parseCurrencyAmount, validateTransactionAmount } from '@/lib/amount'
import { formatCPF, validateCPF } from '@/lib/utils-format'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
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
          <DialogTitle className="text-zinc-800">
            {initialData ? 'Editar Pagamento' : 'Adicionar Pagamento'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="min-w-0 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-zinc-700">Nome Completo</Label>
            <div className="relative">
              <Input
                id="name"
                placeholder="Nome do paciente"
                value={name}
                autoComplete="off"
                onChange={(e) => handleNameChange(e.target.value)}
                onFocus={() => setShowSuggestions(suggestions.length > 0)}
                onBlur={() => setShowSuggestions(false)}
                className={errors.name ? 'border-red-500' : ''}
              />
              {showSuggestions && (
                <ul className="absolute z-50 mt-1 max-h-52 w-full overflow-y-auto rounded-md border border-zinc-200 bg-white py-1 shadow-md">
                  {suggestions.map((patient) => (
                    <li key={patient.id}>
                      <button
                        type="button"
                        className="flex w-full flex-col items-start px-3 py-2 text-left hover:bg-zinc-100"
                        onMouseDown={(e) => {
                          e.preventDefault()
                          handleSelectPatient(patient)
                        }}
                      >
                        <span className="text-sm text-zinc-800">{patient.name}</span>
                        <span className="text-xs text-zinc-500">
                          {patient.cpf ? formatCPF(patient.cpf) : 'Sem CPF cadastrado'}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cpf" className="text-zinc-700">CPF</Label>
            <Input
              id="cpf"
              placeholder="Opcional"
              value={cpf}
              onChange={(e) => handleCpfChange(e.target.value)}
              className={errors.cpf ? 'border-red-500' : ''}
            />
            {errors.cpf && <p className="text-sm text-red-500">{errors.cpf}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount" className="text-zinc-700">Valor (R$)</Label>
            <Input
              id="amount"
              type="text"
              inputMode="decimal"
              placeholder="0,00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className={errors.amount ? 'border-red-500' : ''}
            />
            {errors.amount && <p className="text-sm text-red-500">{errors.amount}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="method" className="text-zinc-700">Método de Pagamento</Label>
            <Select value={method} onValueChange={(value: PaymentMethod) => setMethod(value)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Selecione o método" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pix">Pix</SelectItem>
                <SelectItem value="credit">Cartão de Crédito</SelectItem>
                <SelectItem value="debit">Cartão de Débito</SelectItem>
                <SelectItem value="boleto">Boleto</SelectItem>
                <SelectItem value="cash">Dinheiro</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date" className="text-zinc-700">Data do Pagamento</Label>
            <DateInput
              id="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={errors.date ? 'border-red-500' : ''}
            />
            {errors.date && <p className="text-sm text-red-500">{errors.date}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" className="bg-primary hover:bg-primary/90" disabled={loading}>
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
