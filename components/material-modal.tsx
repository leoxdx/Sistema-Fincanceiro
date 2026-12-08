'use client'

import { useState, useEffect } from 'react'
import { Material } from '@/lib/types'
import { parseCurrencyAmount, parseQuantity } from '@/lib/amount'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2 } from 'lucide-react'

export interface MaterialFormData {
  name: string
  category: string
  unit: string
  quantity: number
  minQuantity: number
  unitCost: number
  supplier: string
  notes: string
}

interface MaterialModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: MaterialFormData) => Promise<void>
  initialData?: Material | null
}

const unitOptions = [
  'Unidade', 'Caixa', 'Pacote', 'Frasco', 'Tubo', 'Ampola', 'Par', 'Kit', 'Rolo', 'Litro', 'ml'
]

export function MaterialModal({ isOpen, onClose, onSave, initialData }: MaterialModalProps) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [unit, setUnit] = useState('Unidade')
  const [quantity, setQuantity] = useState('')
  const [minQuantity, setMinQuantity] = useState('')
  const [unitCost, setUnitCost] = useState('')
  const [supplier, setSupplier] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (initialData) {
      setName(initialData.name)
      setCategory(initialData.category)
      setUnit(initialData.unit || 'Unidade')
      setQuantity(String(initialData.quantity))
      setMinQuantity(String(initialData.minQuantity))
      setUnitCost(initialData.unitCost ? String(initialData.unitCost) : '')
      setSupplier(initialData.supplier)
      setNotes(initialData.notes)
    } else {
      setName('')
      setCategory('')
      setUnit('Unidade')
      setQuantity('')
      setMinQuantity('')
      setUnitCost('')
      setSupplier('')
      setNotes('')
    }
    setErrors({})
  }, [initialData, isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const newErrors: Record<string, string> = {}

    if (!name.trim()) newErrors.name = 'Nome é obrigatório'

    const parsedQuantity = parseQuantity(quantity)
    if (!quantity.trim()) newErrors.quantity = 'Quantidade é obrigatória'
    else if (parsedQuantity === null) newErrors.quantity = 'Quantidade inválida'

    let parsedMin = 0
    if (minQuantity.trim()) {
      const value = parseQuantity(minQuantity)
      if (value === null) newErrors.minQuantity = 'Estoque mínimo inválido'
      else parsedMin = value
    }

    let parsedCost = 0
    if (unitCost.trim()) {
      const value = parseCurrencyAmount(unitCost)
      if (value === null) newErrors.unitCost = 'Custo inválido'
      else parsedCost = value
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setLoading(true)
    try {
      await onSave({
        name: name.trim(),
        category: category.trim() || 'Geral',
        unit: unit || 'Unidade',
        quantity: parsedQuantity ?? 0,
        minQuantity: parsedMin,
        unitCost: parsedCost,
        supplier: supplier.trim(),
        notes: notes.trim()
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
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-[#0b0f17]">
            {initialData ? 'Editar Material' : 'Adicionar Material'}
          </DialogTitle>
          <DialogDescription className="text-slate-600">
            {initialData
              ? 'Atualize os dados, estoque mínimo ou fornecedor deste item.'
              : 'Cadastre um novo insumo odontológico no controle de estoque.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="min-w-0 space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="materialName" className="text-xs font-semibold text-slate-700">Nome do Material</Label>
            <Input
              id="materialName"
              placeholder="Ex: Luva de procedimento, Anestésico, Broca..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'material-name-error' : undefined}
              className={`h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white ${errors.name ? 'border-red-500' : ''}`}
            />
            {errors.name && <p id="material-name-error" role="alert" className="text-xs font-medium text-red-600">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="materialCategory" className="text-xs font-semibold text-slate-700">Categoria</Label>
              <Input
                id="materialCategory"
                placeholder="Ex: Descartáveis, Instrumentos..."
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="materialUnit" className="text-xs font-semibold text-slate-700">Unidade</Label>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger id="materialUnit" aria-label="Selecionar unidade de medida" className="h-10 w-full rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5">
                  <SelectValue placeholder="Unidade" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl">
                  {unitOptions.map((option) => (
                    <SelectItem key={option} value={option}>{option}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="materialQuantity" className="text-xs font-semibold text-slate-700">Quantidade</Label>
              <Input
                id="materialQuantity"
                type="text"
                inputMode="decimal"
                placeholder="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                aria-invalid={Boolean(errors.quantity)}
                aria-describedby={errors.quantity ? 'material-qty-error' : undefined}
                className={`h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white ${errors.quantity ? 'border-red-500' : ''}`}
              />
              {errors.quantity && <p id="material-qty-error" role="alert" className="text-xs font-medium text-red-600">{errors.quantity}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="materialMin" className="text-xs font-semibold text-slate-700">Estoque mínimo</Label>
              <Input
                id="materialMin"
                type="text"
                inputMode="decimal"
                placeholder="0"
                value={minQuantity}
                onChange={(e) => setMinQuantity(e.target.value)}
                aria-invalid={Boolean(errors.minQuantity)}
                aria-describedby={errors.minQuantity ? 'material-min-error' : undefined}
                className={`h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white ${errors.minQuantity ? 'border-red-500' : ''}`}
              />
              {errors.minQuantity && <p id="material-min-error" role="alert" className="text-xs font-medium text-red-600">{errors.minQuantity}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="materialCost" className="text-xs font-semibold text-slate-700">Custo unit. (R$)</Label>
              <Input
                id="materialCost"
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                aria-invalid={Boolean(errors.unitCost)}
                aria-describedby={errors.unitCost ? 'material-cost-error' : undefined}
                className={`h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white ${errors.unitCost ? 'border-red-500' : ''}`}
              />
              {errors.unitCost && <p id="material-cost-error" role="alert" className="text-xs font-medium text-red-600">{errors.unitCost}</p>}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="materialSupplier" className="text-xs font-semibold text-slate-700">Fornecedor (opcional)</Label>
            <Input
              id="materialSupplier"
              placeholder="Ex: Dental Cremer, Fornecedor local..."
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
              className="h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="materialNotes" className="text-xs font-semibold text-slate-700">Observações (opcional)</Label>
            <Input
              id="materialNotes"
              placeholder="Ex: Lote, validade, local de armazenamento..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="h-10 rounded-2xl border-slate-200/90 bg-[#f4f7fc] px-3.5 focus-visible:bg-white"
            />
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
