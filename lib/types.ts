export interface Patient {
  id: string
  name: string
  cpf: string
}

export interface Payment {
  id: string
  patientId: string
  patientName: string
  patientCpf: string
  amount: number
  method: PaymentMethod
  date: string
}

export interface Expense {
  id: string
  description: string
  amount: number
  date: string
}

export type PaymentMethod = 'pix' | 'credit' | 'debit' | 'boleto' | 'cash'

export type MovementType = 'entrada' | 'saida'

export interface Material {
  id: string
  name: string
  category: string
  unit: string
  quantity: number
  minQuantity: number
  unitCost: number
  supplier: string
  notes: string
  updatedAt: string
}

export interface StockMovement {
  id: string
  materialId: string
  type: MovementType
  quantity: number
  reason: string
  createdAt: string
}

export type View = 'dashboard' | 'payments' | 'expenses' | 'inventory' | 'reports'
