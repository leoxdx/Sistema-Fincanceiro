import { formatDateOnlyForDisplay } from './date-utils'

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value)
}

export function formatCPF(cpf: string): string {
  const cleaned = cpf.replace(/\D/g, '')
  if (cleaned.length !== 11) return cpf
  return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
}

export function unformatCPF(cpf: string): string {
  return cpf.replace(/\D/g, '')
}

export function validateCPF(cpf: string): boolean {
  const cleaned = cpf.replace(/\D/g, '')
  if (cleaned.length !== 11) return false
  if (/^(\d)\1+$/.test(cleaned)) return false
  return true
}

export function formatDate(date: string): string {
  return formatDateOnlyForDisplay(date)
}

export function getPaymentMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    pix: 'Pix',
    credit: 'Cartão Crédito',
    debit: 'Cartão Débito',
    boleto: 'Boleto',
    cash: 'Dinheiro'
  }
  return labels[method] || method
}

export function getPaymentMethodColor(method: string): string {
  const colors: Record<string, string> = {
    pix: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70',
    credit: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200/70',
    debit: 'bg-indigo-50 text-indigo-700 ring-1 ring-inset ring-indigo-200/70',
    boleto: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/70',
    cash: 'bg-slate-100 text-slate-700 ring-1 ring-inset ring-slate-200/80'
  }
  return colors[method] || 'bg-slate-100 text-slate-700'
}
