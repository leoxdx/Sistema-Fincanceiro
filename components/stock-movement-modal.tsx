'use client'

import { useState, useEffect } from 'react'
import { Material, MovementType } from '@/lib/types'
import { parseQuantity } from '@/lib/amount'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { Loader2, ArrowDownCircle, ArrowUpCircle } from 'lucide-react'

interface StockMovementModalProps {
  isOpen: boolean
  onClose: () => void
  material: Material | null
  onSave: (materialId: string, data: { type: MovementType; quantity: number; reason: string }) => Promise<void>
}

export function StockMovementModal({ isOpen, onClose, material, onSave }: StockMovementModalProps) {
  const [type, setType] = useState<MovementType>('entrada')
  const [quantity, setQuantity] = useState('')
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setType('entrada')
    setQuantity('')
    setReason('')
    setError(null)
  }, [material, isOpen])

  if (!material) return null

  const parsed = parseQuantity(quantity)
  const preview =
    parsed !== null && parsed > 0
      ? material.quantity + (type === 'entrada' ? parsed : -parsed)
      : null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!quantity.trim() || parsed === null || parsed <= 0) {
      setError('Informe uma quantidade válida maior que zero')
      return
    }

    if (type === 'saida' && parsed > material.quantity) {
      setError(`Estoque insuficiente. Disponível: ${material.quantity} ${material.unit}`)
      return
    }

    setLoading(true)
    try {
      await onSave(material.id, { type, quantity: parsed, reason: reason.trim() })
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
          <DialogTitle className="text-[#0b0f17]">Movimentar Estoque</DialogTitle>
          <DialogDescription className="text-slate-600">
            Registre uma entrada ou saída para atualizar o saldo deste material.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="min-w-0 space-y-4" noValidate>
          <div className="rounded-2xl bg-[#f4f7fc] p-3.5">
            <p className="truncate text-sm font-semibold text-[#0b0f17]">{material.name}</p>
            <p className="mt-0.5 text-xs text-slate-600">
              Estoque atual: <span className="font-semibold text-[#0b0f17]">{material.quantity} {material.unit}</span>
            </p>
          </div>

          <div role="group" aria-label="Tipo de movimentação" className="grid grid-cols-2 gap-3">
            <button
              type="button"
              aria-pressed={type === 'entrada'}
              onClick={() => setType('entrada')}
              className={cn(
                'apple-press flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium',
                type === 'entrada'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              )}
            >
              <ArrowDownCircle className="h-4 w-4" aria-hidden="true" />
              Entrada
            </button>
            <button
              type="button"
              aria-pressed={type === 'saida'}
              onClick={() => setType('saida')}
              className={cn(
                'apple-press flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium',
                type === 'saida'
                  ? 'border-red-500 bg-red-50 text-red-700'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              )}
            >
              <ArrowUpCircle className="h-4 w-4" aria-hidden="true" />
              Saída
            </button>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="movementQuantity" className="text-xs font-semibold text-slate-700">Quantidade</Label>
            <Input
              id="movementQuantity"
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'movement-error' : undefined}
              className="h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white"
              autoFocus
            />
            {preview !== null && (
              <p className="text-xs text-slate-600" aria-live="polite">
                Novo estoque: <span className="font-semibold text-[#0b0f17]">{preview} {material.unit}</span>
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="movementReason" className="text-xs font-semibold text-slate-700">Motivo (opcional)</Label>
            <Input
              id="movementReason"
              placeholder="Ex: Compra, uso em atendimento, perda..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white"
            />
          </div>

          {error && <p id="movement-error" role="alert" className="text-xs font-medium text-red-600">{error}</p>}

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
                'Confirmar'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
