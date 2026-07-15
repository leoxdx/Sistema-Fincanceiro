'use client'

import { useState, useEffect } from 'react'
import { Material, MovementType } from '@/lib/types'
import { parseQuantity } from '@/lib/amount'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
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
          <DialogTitle className="text-zinc-800">Movimentar Estoque</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="min-w-0 space-y-4">
          <div className="rounded-lg bg-zinc-50 p-3">
            <p className="truncate text-sm font-semibold text-zinc-800">{material.name}</p>
            <p className="mt-0.5 text-xs text-zinc-500">
              Estoque atual: <span className="font-medium text-zinc-700">{material.quantity} {material.unit}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setType('entrada')}
              className={cn(
                'flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-all',
                type === 'entrada'
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                  : 'border-zinc-200 text-zinc-500 hover:bg-zinc-50'
              )}
            >
              <ArrowDownCircle className="h-4 w-4" />
              Entrada
            </button>
            <button
              type="button"
              onClick={() => setType('saida')}
              className={cn(
                'flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-all',
                type === 'saida'
                  ? 'border-red-500 bg-red-50 text-red-600'
                  : 'border-zinc-200 text-zinc-500 hover:bg-zinc-50'
              )}
            >
              <ArrowUpCircle className="h-4 w-4" />
              Saída
            </button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="movementQuantity" className="text-zinc-700">Quantidade</Label>
            <Input
              id="movementQuantity"
              type="text"
              inputMode="decimal"
              placeholder="0"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              autoFocus
            />
            {preview !== null && (
              <p className="text-xs text-zinc-500">
                Novo estoque: <span className="font-semibold text-zinc-700">{preview} {material.unit}</span>
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="movementReason" className="text-zinc-700">Motivo (opcional)</Label>
            <Input
              id="movementReason"
              placeholder="Ex: Compra, uso em atendimento, perda..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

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
                'Confirmar'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
