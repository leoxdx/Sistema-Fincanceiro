'use client'

import { useState, useEffect } from 'react'
import { Material } from '@/lib/types'
import { parseCurrencyAmount, parseQuantity } from '@/lib/amount'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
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
          <DialogTitle className="text-zinc-800">
            {initialData ? 'Editar Material' : 'Adicionar Material'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="min-w-0 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="materialName" className="text-zinc-700">Nome do Material</Label>
            <Input
              id="materialName"
              placeholder="Ex: Luva de procedimento, Anestésico, Broca..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="materialCategory" className="text-zinc-700">Categoria</Label>
              <Input
                id="materialCategory"
                placeholder="Ex: Descartáveis, Instrumentos..."
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-zinc-700">Unidade</Label>
              <Select value={unit} onValueChange={setUnit}>
                <SelectTrigger className="w-full bg-white">
                  <SelectValue placeholder="Unidade" />
                </SelectTrigger>
                <SelectContent>
                  {unitOptions.map((option) => (
                    <SelectItem key={option} value={option}>{option}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="materialQuantity" className="text-zinc-700">Quantidade</Label>
              <Input
                id="materialQuantity"
                type="text"
                inputMode="decimal"
                placeholder="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className={errors.quantity ? 'border-red-500' : ''}
              />
              {errors.quantity && <p className="text-sm text-red-500">{errors.quantity}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="materialMin" className="text-zinc-700">Estoque mínimo</Label>
              <Input
                id="materialMin"
                type="text"
                inputMode="decimal"
                placeholder="0"
                value={minQuantity}
                onChange={(e) => setMinQuantity(e.target.value)}
                className={errors.minQuantity ? 'border-red-500' : ''}
              />
              {errors.minQuantity && <p className="text-sm text-red-500">{errors.minQuantity}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="materialCost" className="text-zinc-700">Custo unit. (R$)</Label>
              <Input
                id="materialCost"
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={unitCost}
                onChange={(e) => setUnitCost(e.target.value)}
                className={errors.unitCost ? 'border-red-500' : ''}
              />
              {errors.unitCost && <p className="text-sm text-red-500">{errors.unitCost}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="materialSupplier" className="text-zinc-700">Fornecedor (opcional)</Label>
            <Input
              id="materialSupplier"
              placeholder="Ex: Dental Cremer, Fornecedor local..."
              value={supplier}
              onChange={(e) => setSupplier(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="materialNotes" className="text-zinc-700">Observações (opcional)</Label>
            <Input
              id="materialNotes"
              placeholder="Ex: Lote, validade, local de armazenamento..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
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
