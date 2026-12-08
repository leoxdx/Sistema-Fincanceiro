import { Material, MovementType, PaymentMethod } from '@/lib/types'
import { createDateOnlyRange, createMonthDateRange, formatDateOnlyFromDate, parseDateOnlyToUtcDate } from '@/lib/date-utils'
import { normalizePatientCpf } from '@/lib/patient-cpf'

export interface DemoPatient {
  id: number
  name: string
  cpf: string
  createdAt: Date
}

export interface DemoPayment {
  id: number
  patientId: number
  amount: number
  method: PaymentMethod
  date: Date
  createdAt: Date
}

export interface DemoExpense {
  id: number
  description: string
  amount: number
  date: Date
  createdAt: Date
}

export interface DemoMaterial {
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

export interface DemoStockMovement {
  id: number
  materialId: number
  type: MovementType
  quantity: number
  reason: string
  createdAt: Date
}

interface DemoStore {
  nextPatientId: number
  nextPaymentId: number
  nextExpenseId: number
  nextMaterialId: number
  nextMovementId: number
  patients: DemoPatient[]
  payments: DemoPayment[]
  expenses: DemoExpense[]
  materials: DemoMaterial[]
  movements: DemoStockMovement[]
}

declare global {
  // eslint-disable-next-line no-var
  var __clinicaflowDemoStore: DemoStore | undefined
}

export function isDemoFallbackEnabled(): boolean {
  return !process.env.DATABASE_URL
}

function makeDate(monthsBack: number, day: number): Date {
  const now = new Date()
  const target = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsBack, 1, 12, 0, 0))
  const maxDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate()
  const clampedDay = Math.min(day, monthsBack === 0 ? Math.max(1, now.getUTCDate()) : maxDay)
  return new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), clampedDay, 12, 0, 0))
}

function createInitialStore(): DemoStore {
  const now = new Date()

  const patients: DemoPatient[] = [
    { id: 1, name: 'Maria Silva Santos',     cpf: '12345678900', createdAt: now },
    { id: 2, name: 'João Pedro Oliveira',    cpf: '98765432100', createdAt: now },
    { id: 3, name: 'Ana Carolina Lima',      cpf: '45678912300', createdAt: now },
    { id: 4, name: 'Carlos Eduardo Souza',   cpf: '32165498700', createdAt: now },
    { id: 5, name: 'Fernanda Costa Almeida', cpf: '74185296300', createdAt: now },
    { id: 6, name: 'Rafael Mendes Rocha',    cpf: '15935748600', createdAt: now },
    { id: 7, name: 'Juliana Ferreira Dias',  cpf: '25814736900', createdAt: now },
    { id: 8, name: 'Bruno Henrique Martins', cpf: '36925814700', createdAt: now },
  ]

  const methods: PaymentMethod[] = ['pix', 'credit', 'debit', 'boleto', 'cash']
  const payments: DemoPayment[] = []
  let paymentId = 1

  // Gera histórico rico dos últimos 6 meses + mês atual
  const monthlyPaymentTemplates = [
    { monthsBack: 0, amounts: [1850, 1200, 950, 2400, 680, 1450, 820, 3100, 540, 1780] },
    { monthsBack: 1, amounts: [2100, 1350, 890, 1600, 2800, 750, 1120] },
    { monthsBack: 2, amounts: [1950, 1400, 2250, 980, 1750, 640] },
    { monthsBack: 3, amounts: [1600, 2450, 1180, 890, 2050] },
    { monthsBack: 4, amounts: [2300, 1250, 1500, 920, 1840] },
    { monthsBack: 5, amounts: [1480, 1920, 1100, 2600] },
  ]

  for (const bucket of monthlyPaymentTemplates) {
    bucket.amounts.forEach((amount, idx) => {
      const date = makeDate(bucket.monthsBack, Math.max(1, 26 - idx * 2))
      payments.push({
        id: paymentId,
        patientId: patients[(paymentId - 1) % patients.length].id,
        amount,
        method: methods[(paymentId - 1) % methods.length],
        date,
        createdAt: date,
      })
      paymentId++
    })
  }

  const expenses: DemoExpense[] = []
  let expenseId = 1
  const expenseTemplates = [
    { monthsBack: 0, items: [
      { description: 'Aluguel do consultório',              amount: 3000.00, day: 5 },
      { description: 'Salário assistente odontológica',     amount: 2200.00, day: 5 },
      { description: 'Compra de materiais odontológicos',   amount: 1250.00, day: 4 },
      { description: 'Conta de energia elétrica',           amount: 480.90,  day: 3 },
      { description: 'Material de limpeza e esterilização', amount: 320.50,  day: 2 },
      { description: 'Internet fibra e telefonia',          amount: 199.90,  day: 2 },
      { description: 'Marketing digital e anúncios',        amount: 550.00,  day: 1 },
    ]},
    { monthsBack: 1, items: [
      { description: 'Aluguel do consultório',              amount: 3000.00, day: 10 },
      { description: 'Salário assistente odontológica',     amount: 2200.00, day: 5 },
      { description: 'Manutenção de autoclave',             amount: 650.00,  day: 14 },
      { description: 'Reposição de anestésicos e resinas',  amount: 980.00,  day: 18 },
      { description: 'Energia e internet',                  amount: 640.00,  day: 20 },
    ]},
    { monthsBack: 2, items: [
      { description: 'Aluguel do consultório',              amount: 3000.00, day: 10 },
      { description: 'Salário assistente odontológica',     amount: 2200.00, day: 5 },
      { description: 'Compra de descartáveis',              amount: 870.00,  day: 16 },
      { description: 'Marketing digital',                   amount: 500.00,  day: 22 },
    ]},
    { monthsBack: 3, items: [
      { description: 'Aluguel do consultório',              amount: 3000.00, day: 10 },
      { description: 'Salário assistente odontológica',     amount: 2200.00, day: 5 },
      { description: 'Manutenção de cadeira odontológica',  amount: 1100.00, day: 19 },
    ]},
    { monthsBack: 4, items: [
      { description: 'Aluguel do consultório',              amount: 3000.00, day: 10 },
      { description: 'Salário assistente odontológica',     amount: 2200.00, day: 5 },
      { description: 'Materiais restauradores',             amount: 790.00,  day: 15 },
    ]},
    { monthsBack: 5, items: [
      { description: 'Aluguel do consultório',              amount: 3000.00, day: 10 },
      { description: 'Salário assistente odontológica',     amount: 2200.00, day: 5 },
      { description: 'Contabilidade e taxas',               amount: 620.00,  day: 12 },
    ]},
  ]

  for (const bucket of expenseTemplates) {
    for (const item of bucket.items) {
      const date = makeDate(bucket.monthsBack, item.day)
      expenses.push({
        id: expenseId++,
        description: item.description,
        amount: item.amount,
        date,
        createdAt: date,
      })
    }
  }

  const materials: DemoMaterial[] = [
    { id: 1, name: 'Luva de Procedimento Nitrílica (M)', category: 'Descartáveis', unit: 'Caixa', quantity: 12, minQuantity: 5, unitCost: 38.90, supplier: 'Dental Cremer', notes: 'Caixa com 100 unidades — Armário A1', updatedAt: now },
    { id: 2, name: 'Anestésico Lidocaína 2% c/ Epinefrina', category: 'Anestésicos', unit: 'Caixa', quantity: 3, minQuantity: 4, unitCost: 92.50, supplier: 'DFL Odontologia', notes: 'Caixa com 50 tubetes — Estoque abaixo do mínimo', updatedAt: now },
    { id: 3, name: 'Resina Composta Z350 XT (Cor A2)', category: 'Restauradores', unit: 'Tubo', quantity: 6, minQuantity: 3, unitCost: 145.00, supplier: '3M Oral Care', notes: 'Seringa 4g — Gaveta 2', updatedAt: now },
    { id: 4, name: 'Ácido Fosfórico 37% Gel', category: 'Restauradores', unit: 'Tubo', quantity: 2, minQuantity: 3, unitCost: 18.50, supplier: 'FGM Dental', notes: 'Seringa 2,5ml — Incluir na próxima compra', updatedAt: now },
    { id: 5, name: 'Máscara Cirúrgica Tripla Descartável', category: 'Descartáveis', unit: 'Caixa', quantity: 9, minQuantity: 4, unitCost: 22.00, supplier: 'Dental Speed', notes: 'Caixa com 50 unidades', updatedAt: now },
    { id: 6, name: 'Broca Diamantada Esférica 1014', category: 'Instrumentos', unit: 'Unidade', quantity: 15, minQuantity: 5, unitCost: 14.90, supplier: 'KG Sorensen', notes: 'Alta rotação — Esterilizadas', updatedAt: now },
    { id: 7, name: 'Sugador Descartável Odontológico', category: 'Descartáveis', unit: 'Pacote', quantity: 0, minQuantity: 4, unitCost: 16.80, supplier: 'Dental Cremer', notes: 'Pacote com 40 unidades — Reposição urgente', updatedAt: now },
    { id: 8, name: 'Água Destilada para Autoclave', category: 'Esterilização', unit: 'Litro', quantity: 10, minQuantity: 5, unitCost: 9.50, supplier: 'BioClean Lab', notes: 'Sala de esterilização', updatedAt: now },
  ]

  const movements: DemoStockMovement[] = [
    { id: 1, materialId: 1, type: 'entrada', quantity: 16, reason: 'Reposição mensal de estoque', createdAt: makeDate(0, 1) },
    { id: 2, materialId: 1, type: 'saida',   quantity: 4,  reason: 'Uso em atendimentos clínicos', createdAt: now },
    { id: 3, materialId: 2, type: 'entrada', quantity: 6,  reason: 'Compra fornecedor DFL', createdAt: makeDate(0, 1) },
    { id: 4, materialId: 2, type: 'saida',   quantity: 3,  reason: 'Procedimentos cirúrgicos', createdAt: now },
    { id: 5, materialId: 7, type: 'saida',   quantity: 5,  reason: 'Uso diário no consultório', createdAt: now },
  ]

  return {
    nextPatientId: patients.length + 1,
    nextPaymentId: paymentId,
    nextExpenseId: expenseId,
    nextMaterialId: materials.length + 1,
    nextMovementId: movements.length + 1,
    patients,
    payments,
    expenses,
    materials,
    movements,
  }
}

export function getDemoStore(): DemoStore {
  if (!globalThis.__clinicaflowDemoStore) {
    globalThis.__clinicaflowDemoStore = createInitialStore()
  }
  return globalThis.__clinicaflowDemoStore
}

export function formatDemoCpf(cpf: string): string {
  const digits = cpf.replace(/\D/g, '')
  if (digits.length !== 11) return cpf
  return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
}

export function listDemoPayments(month: string | null, year: string | null) {
  const store = getDemoStore()
  let rows = [...store.payments]

  if (month && year) {
    const { start, end } = createMonthDateRange(year, month)
    rows = rows.filter((p) => p.date >= start && p.date < end)
  }

  rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

  return rows.map((payment) => {
    const patient = store.patients.find((pt) => pt.id === payment.patientId)
    return {
      id: payment.id.toString(),
      patientId: payment.patientId.toString(),
      patientName: patient?.name ?? 'Paciente',
      patientCpf: patient ? formatDemoCpf(patient.cpf) : '',
      amount: payment.amount,
      method: payment.method,
      date: formatDateOnlyFromDate(payment.date),
    }
  })
}

export function createDemoPayment(input: {
  patientName: string
  patientCpf: string
  amount: number
  method: PaymentMethod
  date: string
}) {
  const store = getDemoStore()
  const normalizedCpf = normalizePatientCpf(input.patientCpf)
  let patient = normalizedCpf ? store.patients.find((p) => p.cpf === normalizedCpf) : undefined

  if (patient) {
    patient.name = input.patientName
  } else {
    patient = {
      id: store.nextPatientId++,
      name: input.patientName,
      cpf: normalizedCpf || '',
      createdAt: new Date(),
    }
    store.patients.push(patient)
  }

  const payment: DemoPayment = {
    id: store.nextPaymentId++,
    patientId: patient.id,
    amount: input.amount,
    method: input.method,
    date: parseDateOnlyToUtcDate(input.date),
    createdAt: new Date(),
  }
  store.payments.unshift(payment)

  return {
    id: payment.id.toString(),
    patientId: payment.patientId.toString(),
    patientName: patient.name,
    patientCpf: formatDemoCpf(patient.cpf),
    amount: payment.amount,
    method: payment.method,
    date: formatDateOnlyFromDate(payment.date),
  }
}

export function updateDemoPayment(
  id: number,
  input: { patientName: string; patientCpf: string; amount: number; method: PaymentMethod; date: string }
) {
  const store = getDemoStore()
  const payment = store.payments.find((p) => p.id === id)
  if (!payment) return null

  const normalizedCpf = normalizePatientCpf(input.patientCpf)
  let patient = normalizedCpf ? store.patients.find((p) => p.cpf === normalizedCpf) : undefined
  if (patient) {
    patient.name = input.patientName
  } else {
    patient = {
      id: store.nextPatientId++,
      name: input.patientName,
      cpf: normalizedCpf || '',
      createdAt: new Date(),
    }
    store.patients.push(patient)
  }

  payment.patientId = patient.id
  payment.amount = input.amount
  payment.method = input.method
  payment.date = parseDateOnlyToUtcDate(input.date)

  return {
    id: payment.id.toString(),
    patientId: payment.patientId.toString(),
    patientName: patient.name,
    patientCpf: formatDemoCpf(patient.cpf),
    amount: payment.amount,
    method: payment.method,
    date: formatDateOnlyFromDate(payment.date),
  }
}

export function deleteDemoPayment(id: number): boolean {
  const store = getDemoStore()
  const idx = store.payments.findIndex((p) => p.id === id)
  if (idx === -1) return false
  store.payments.splice(idx, 1)
  return true
}

export function listDemoExpenses(month: string | null, year: string | null) {
  const store = getDemoStore()
  let rows = [...store.expenses]

  if (month && year) {
    const { start, end } = createMonthDateRange(year, month)
    rows = rows.filter((e) => e.date >= start && e.date < end)
  }

  rows.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())

  return rows.map((expense) => ({
    id: expense.id.toString(),
    description: expense.description,
    amount: expense.amount,
    date: formatDateOnlyFromDate(expense.date),
  }))
}

export function createDemoExpense(input: { description: string; amount: number; date: string }) {
  const store = getDemoStore()
  const expense: DemoExpense = {
    id: store.nextExpenseId++,
    description: input.description,
    amount: input.amount,
    date: parseDateOnlyToUtcDate(input.date),
    createdAt: new Date(),
  }
  store.expenses.unshift(expense)

  return {
    id: expense.id.toString(),
    description: expense.description,
    amount: expense.amount,
    date: formatDateOnlyFromDate(expense.date),
  }
}

export function updateDemoExpense(id: number, input: { description: string; amount: number; date: string }) {
  const store = getDemoStore()
  const expense = store.expenses.find((e) => e.id === id)
  if (!expense) return null

  expense.description = input.description
  expense.amount = input.amount
  expense.date = parseDateOnlyToUtcDate(input.date)

  return {
    id: expense.id.toString(),
    description: expense.description,
    amount: expense.amount,
    date: formatDateOnlyFromDate(expense.date),
  }
}

export function deleteDemoExpense(id: number): boolean {
  const store = getDemoStore()
  const idx = store.expenses.findIndex((e) => e.id === id)
  if (idx === -1) return false
  store.expenses.splice(idx, 1)
  return true
}

export function serializeDemoMaterial(m: DemoMaterial): Material {
  return {
    id: m.id.toString(),
    name: m.name,
    category: m.category,
    unit: m.unit,
    quantity: m.quantity,
    minQuantity: m.minQuantity,
    unitCost: m.unitCost,
    supplier: m.supplier,
    notes: m.notes,
    updatedAt: m.updatedAt.toISOString(),
  }
}

export function listDemoMaterials(): Material[] {
  const store = getDemoStore()
  return [...store.materials]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(serializeDemoMaterial)
}

export function createDemoMaterial(data: Omit<DemoMaterial, 'id' | 'updatedAt'>): Material {
  const store = getDemoStore()
  const material: DemoMaterial = {
    id: store.nextMaterialId++,
    ...data,
    updatedAt: new Date(),
  }
  store.materials.push(material)
  return serializeDemoMaterial(material)
}

export function updateDemoMaterial(id: number, data: Omit<DemoMaterial, 'id' | 'updatedAt'>): Material | null {
  const store = getDemoStore()
  const material = store.materials.find((m) => m.id === id)
  if (!material) return null
  Object.assign(material, data, { updatedAt: new Date() })
  return serializeDemoMaterial(material)
}

export function deleteDemoMaterial(id: number): boolean {
  const store = getDemoStore()
  const idx = store.materials.findIndex((m) => m.id === id)
  if (idx === -1) return false
  store.materials.splice(idx, 1)
  store.movements = store.movements.filter((mv) => mv.materialId !== id)
  return true
}

export function recordDemoMovement(
  materialId: number,
  data: { type: MovementType; quantity: number; reason: string }
) {
  const store = getDemoStore()
  const material = store.materials.find((m) => m.id === materialId)
  if (!material) return { error: 'not_found' as const }

  const delta = data.type === 'entrada' ? data.quantity : -data.quantity
  const newQuantity = material.quantity + delta
  if (newQuantity < 0) return { error: 'insufficient' as const, available: material.quantity }

  material.quantity = newQuantity
  material.updatedAt = new Date()

  const movement: DemoStockMovement = {
    id: store.nextMovementId++,
    materialId,
    type: data.type,
    quantity: data.quantity,
    reason: data.reason,
    createdAt: new Date(),
  }
  store.movements.unshift(movement)

  return {
    material: serializeDemoMaterial(material),
    movement: {
      id: movement.id.toString(),
      materialId: movement.materialId.toString(),
      type: movement.type,
      quantity: movement.quantity,
      reason: movement.reason,
      createdAt: movement.createdAt.toISOString(),
    },
  }
}

export function getDemoDashboardData(start: string, end: string) {
  const store = getDemoStore()
  const range = createDateOnlyRange(start, end)
  const payments = store.payments.filter((p) => p.date >= range.start && p.date < range.end)
  const expenses = store.expenses.filter((e) => e.date >= range.start && e.date < range.end)
  return { payments, expenses, range }
}

export function searchDemoPatients(query: string) {
  const store = getDemoStore()
  const q = query.toLowerCase()
  const seen = new Set<string>()
  const results: { id: string; name: string; cpf: string }[] = []

  for (const p of store.patients) {
    if (!p.name.toLowerCase().includes(q)) continue
    const cpf = formatDemoCpf(p.cpf)
    const key = `${p.name.trim().toLowerCase()}|${cpf}`
    if (seen.has(key)) continue
    seen.add(key)
    results.push({ id: p.id.toString(), name: p.name, cpf })
    if (results.length >= 8) break
  }

  return results
}

export function getDemoReportRecords(year: string, month: string, excludeCash: boolean) {
  const store = getDemoStore()
  const { start, end } = createMonthDateRange(year, month)

  const payments = store.payments
    .filter((p) => p.date >= start && p.date < end && (!excludeCash || p.method !== 'cash'))
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .map((p) => {
      const patient = store.patients.find((pt) => pt.id === p.patientId)
      return {
        ...p,
        patient: {
          name: patient?.name ?? 'Paciente',
          cpf: patient?.cpf ?? '',
        },
      }
    })

  const expenses = store.expenses
    .filter((e) => e.date >= start && e.date < end)
    .sort((a, b) => a.date.getTime() - b.date.getTime())

  return { payments, expenses }
}
