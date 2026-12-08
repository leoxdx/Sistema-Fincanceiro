'use client'

import { useState } from 'react'
import { Payment, PaymentMethod } from '@/lib/types'
import { formatCurrency, formatDate, getPaymentMethodLabel, getPaymentMethodColor } from '@/lib/utils-format'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { Loader2, Plus, Search, Pencil, Trash2, Users } from 'lucide-react'
import { PaymentModal } from './payment-modal'

interface PaymentsViewProps {
  payments: Payment[]
  onAddPayment: (payment: Omit<Payment, 'id'>) => Promise<void>
  onEditPayment: (payment: Payment) => Promise<void>
  onDeletePayment: (id: string) => Promise<void>
  onFilterChange: (month: string, year: string) => Promise<void>
  currentMonth: string
  currentYear: string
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

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function PaymentsView({ payments, onAddPayment, onEditPayment, onDeletePayment, onFilterChange, currentMonth, currentYear }: PaymentsViewProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [filterLoading, setFilterLoading] = useState(false)

  const filteredPayments = payments.filter((payment) =>
    payment.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    payment.patientCpf.includes(searchTerm)
  )

  const handleEdit = (payment: Payment) => {
    setEditingPayment(payment)
    setIsModalOpen(true)
  }

  const handleModalClose = () => {
    setIsModalOpen(false)
    setEditingPayment(null)
  }

  const handleSave = async (data: { patientName: string; patientCpf: string; amount: number; method: PaymentMethod; date: string }) => {
    if (editingPayment) {
      await onEditPayment({ ...editingPayment, ...data })
    } else {
      await onAddPayment({ patientId: Date.now().toString(), ...data })
    }
    handleModalClose()
  }

  const handleFilterChange = async (month: string, year: string) => {
    setFilterLoading(true)
    try {
      await onFilterChange(month, year)
    } finally {
      setFilterLoading(false)
    }
  }

  const totalPayments = filteredPayments.reduce((sum, payment) => sum + payment.amount, 0)
  const uniquePatients = Array.from(new Set(filteredPayments.map((p) => p.patientName))).slice(0, 6)

  return (
    <div className="space-y-5">
      {/* Scarlet Top Bento Summary */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="scarlet-hero-gradient relative overflow-hidden rounded-[26px] p-6 text-white shadow-[0_12px_32px_rgba(0,87,255,0.2)] lg:col-span-7">
          <p className="text-sm font-medium text-white/85">Total recebido no período</p>
          <p className="mt-2 text-4xl font-light tracking-tight tabular-nums">
            {formatCurrency(totalPayments)}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {uniquePatients.length > 0 && (
              <div className="flex -space-x-2">
                {uniquePatients.map((name) => (
                  <span
                    key={name}
                    title={name}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#1d7bff] bg-white/95 text-[11px] font-semibold text-[#0057ff]"
                  >
                    {getInitials(name)}
                  </span>
                ))}
              </div>
            )}
            <span className="text-xs text-white/85">
              {filteredPayments.length} {filteredPayments.length === 1 ? 'pagamento registrado' : 'pagamentos registrados'}
            </span>
          </div>
        </div>

        <div className="scarlet-card flex flex-col justify-between rounded-[26px] p-5 lg:col-span-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="payments-month" className="text-xs font-semibold text-slate-700">Mês</Label>
              <Select value={currentMonth} disabled={filterLoading} onValueChange={(month) => handleFilterChange(month, currentYear)}>
                <SelectTrigger id="payments-month" aria-label="Selecionar mês dos pagamentos" className="h-10 w-full rounded-full border-slate-200/90 bg-[#f4f7fc] px-4">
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
              <Label htmlFor="payments-year" className="text-xs font-semibold text-slate-700">Ano</Label>
              <Select value={currentYear} disabled={filterLoading} onValueChange={(year) => handleFilterChange(currentMonth, year)}>
                <SelectTrigger id="payments-year" aria-label="Selecionar ano dos pagamentos" className="h-10 w-full rounded-full border-slate-200/90 bg-[#f4f7fc] px-4">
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
              Filtre o histórico financeiro por competência mensal.
            </p>
          )}
        </div>
      </div>

      {/* Main List Card */}
      <div className="scarlet-card rounded-[26px] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <Users className="h-4 w-4 text-slate-600" />
            <h2 className="text-base font-semibold text-[#0b0f17]">Pagamentos de pacientes</h2>
            <span className="rounded-full bg-[#f1f5fb] px-2.5 py-0.5 text-xs font-medium text-slate-500">
              {filteredPayments.length}
            </span>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <Input
                type="search"
                aria-label="Buscar pagamentos por nome ou CPF"
                placeholder="Buscar por nome ou CPF..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className="h-10 rounded-full border-slate-200/90 bg-[#f4f7fc] pl-10 text-sm focus-visible:bg-white focus-visible:ring-[#0057ff]"
              />
            </div>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="h-10 rounded-full bg-[#0b0f17] px-5 text-sm font-medium text-white shadow-[0_6px_18px_rgba(11,15,23,0.16)] hover:bg-[#1a2234]"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Adicionar Pagamento
            </Button>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className={`mt-5 space-y-3 md:hidden ${filterLoading ? 'opacity-55' : ''}`}>
          {filterLoading ? (
            <div className="rounded-2xl bg-[#f7f9fd] p-6 text-center text-sm text-slate-600">
              Carregando pagamentos...
            </div>
          ) : filteredPayments.length === 0 ? (
            <div className="rounded-2xl bg-[#f7f9fd] p-6 text-center text-sm text-slate-600">
              Nenhum pagamento encontrado
            </div>
          ) : (
            filteredPayments.map((payment) => (
              <div key={payment.id} className="rounded-2xl bg-[#f7f9fd] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-xs font-semibold text-[#0057ff]">
                      {getInitials(payment.patientName)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0b0f17]">{payment.patientName}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{payment.patientCpf || 'CPF não informado'}</p>
                    </div>
                  </div>
                  <Badge className={`${getPaymentMethodColor(payment.method)} shrink-0 rounded-full border-0 px-2.5 py-0.5 text-xs font-medium`}>
                    {getPaymentMethodLabel(payment.method)}
                  </Badge>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <p className="text-base font-semibold text-[#0b0f17] tabular-nums">{formatCurrency(payment.amount)}</p>
                    <p className="text-xs text-slate-600">{formatDate(payment.date)}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Button variant="outline" size="icon" aria-label={`Editar pagamento de ${payment.patientName}`} onClick={() => handleEdit(payment)} className="h-9 w-9 rounded-full border-slate-200 bg-white">
                      <Pencil className="h-4 w-4 text-slate-600" aria-hidden="true" />
                    </Button>
                    <Button variant="outline" size="icon" aria-label={`Excluir pagamento de ${payment.patientName}`} onClick={() => setDeleteId(payment.id)} className="h-9 w-9 rounded-full border-slate-200 bg-white hover:border-red-200 hover:text-red-600">
                      <Trash2 className="h-4 w-4 text-slate-600" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className={`mt-5 hidden overflow-hidden rounded-2xl border border-slate-100 md:block ${filterLoading ? 'opacity-55' : ''}`}>
          <Table>
            <TableHeader>
              <TableRow className="border-slate-100 bg-[#f7f9fd] hover:bg-[#f7f9fd]">
                <TableHead className="text-xs font-semibold text-slate-600">Paciente</TableHead>
                <TableHead className="text-xs font-semibold text-slate-600">CPF</TableHead>
                <TableHead className="text-xs font-semibold text-slate-600">Valor pago</TableHead>
                <TableHead className="text-xs font-semibold text-slate-600">Método</TableHead>
                <TableHead className="text-xs font-semibold text-slate-600">Data</TableHead>
                <TableHead className="text-right text-xs font-semibold text-slate-600">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filterLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center">
                    <Loader2 className="mx-auto h-5 w-5 animate-spin text-[#0066ff]" />
                  </TableCell>
                </TableRow>
              ) : filteredPayments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-sm text-slate-600">
                    Nenhum pagamento encontrado
                  </TableCell>
                </TableRow>
              ) : (
                filteredPayments.map((payment) => (
                  <TableRow key={payment.id} className="border-slate-100/80 transition-colors hover:bg-[#f7faff]">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-xs font-semibold text-[#0057ff]">
                          {getInitials(payment.patientName)}
                        </div>
                        <span className="font-medium text-[#0b0f17]">{payment.patientName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">{payment.patientCpf || 'CPF não informado'}</TableCell>
                    <TableCell className="font-semibold text-[#0b0f17] tabular-nums">{formatCurrency(payment.amount)}</TableCell>
                    <TableCell>
                      <Badge className={`${getPaymentMethodColor(payment.method)} rounded-full border-0 px-3 py-1 text-xs font-medium`}>
                        {getPaymentMethodLabel(payment.method)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">{formatDate(payment.date)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Editar pagamento de ${payment.patientName}`}
                          onClick={() => handleEdit(payment)}
                          className="h-8 w-8 rounded-full text-slate-600 hover:bg-[#eef4ff] hover:text-[#0047cc]"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Excluir pagamento de ${payment.patientName}`}
                          onClick={() => setDeleteId(payment.id)}
                          className="h-8 w-8 rounded-full text-slate-600 hover:bg-red-50 hover:text-red-600"
                        >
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

      <PaymentModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSave={handleSave}
        initialData={editingPayment}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent className="rounded-[24px]">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir este pagamento? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                try {
                  if (deleteId) await onDeletePayment(deleteId)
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
