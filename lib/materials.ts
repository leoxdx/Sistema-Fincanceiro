import { Material, StockMovement } from '@/lib/types'

interface MaterialRow {
  id: number
  name: string
  category: string
  unit: string
  quantity: number
  minQuantity: number
  unitCost: number
  supplier: string
  notes: string
  updatedAt: Date
}

interface StockMovementRow {
  id: number
  materialId: number
  type: 'entrada' | 'saida'
  quantity: number
  reason: string
  createdAt: Date
}

export function serializeMaterial(material: MaterialRow): Material {
  return {
    id: material.id.toString(),
    name: material.name,
    category: material.category,
    unit: material.unit,
    quantity: material.quantity,
    minQuantity: material.minQuantity,
    unitCost: material.unitCost,
    supplier: material.supplier,
    notes: material.notes,
    updatedAt: material.updatedAt.toISOString()
  }
}

export function serializeMovement(movement: StockMovementRow): StockMovement {
  return {
    id: movement.id.toString(),
    materialId: movement.materialId.toString(),
    type: movement.type,
    quantity: movement.quantity,
    reason: movement.reason,
    createdAt: movement.createdAt.toISOString()
  }
}

export type MaterialStatus = 'ok' | 'low' | 'out'

export function getMaterialStatus(material: Pick<Material, 'quantity' | 'minQuantity'>): MaterialStatus {
  if (material.quantity <= 0) return 'out'
  if (material.quantity <= material.minQuantity) return 'low'
  return 'ok'
}
