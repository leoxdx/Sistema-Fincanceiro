// seed.mjs — popula o banco DEMO com dados fake de uma clínica odontológica
// Como rodar:  node seed.mjs   (ou pnpm db:seed)
import { createRequire } from 'node:module'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Carrega .env automaticamente caso DATABASE_URL não esteja no ambiente
if (!process.env.DATABASE_URL) {
  const envPath = resolve(process.cwd(), '.env')
  if (existsSync(envPath)) {
    for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eqIdx = trimmed.indexOf('=')
      if (eqIdx === -1) continue
      const key = trimmed.slice(0, eqIdx).trim()
      let val = trimmed.slice(eqIdx + 1).trim()
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1)
      }
      if (!(key in process.env)) process.env[key] = val
    }
  }
}

const require = createRequire(import.meta.url)
const { PrismaClient } = require('./lib/generated/prisma')

const prisma = new PrismaClient()

// ---- helpers ----
function daysAgo(n) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(12, 0, 0, 0)
  return d
}

function makeDate(monthsBack, day) {
  const now = new Date()
  const target = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsBack, 1, 12, 0, 0))
  const maxDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate()
  const clampedDay = Math.min(day, monthsBack === 0 ? Math.max(1, now.getUTCDate()) : maxDay)
  return new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), clampedDay, 12, 0, 0))
}

const patients = [
  { name: 'Maria Silva Santos',     cpf: '123.456.789-00' },
  { name: 'João Pedro Oliveira',    cpf: '987.654.321-00' },
  { name: 'Ana Carolina Lima',      cpf: '456.789.123-00' },
  { name: 'Carlos Eduardo Souza',   cpf: '321.654.987-00' },
  { name: 'Fernanda Costa Almeida', cpf: '741.852.963-00' },
  { name: 'Rafael Mendes Rocha',    cpf: '159.357.486-00' },
  { name: 'Juliana Ferreira Dias',  cpf: '258.147.369-00' },
  { name: 'Bruno Henrique Martins', cpf: '369.258.147-00' },
]

const methods = ['pix', 'credit', 'debit', 'boleto', 'cash']

const monthlyPaymentTemplates = [
  { monthsBack: 0, amounts: [1850, 1200, 950, 2400, 680, 1450, 820, 3100, 540, 1780] },
  { monthsBack: 1, amounts: [2100, 1350, 890, 1600, 2800, 750, 1120] },
  { monthsBack: 2, amounts: [1950, 1400, 2250, 980, 1750, 640] },
  { monthsBack: 3, amounts: [1600, 2450, 1180, 890, 2050] },
  { monthsBack: 4, amounts: [2300, 1250, 1500, 920, 1840] },
  { monthsBack: 5, amounts: [1480, 1920, 1100, 2600] },
]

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

const expenses = expenseTemplates.flatMap((bucket) =>
  bucket.items.map((item) => ({
    description: item.description,
    amount: item.amount,
    date: makeDate(bucket.monthsBack, item.day),
  }))
)

const materials = [
  {
    name: 'Luva de Procedimento Nitrílica (M)',
    category: 'Descartáveis',
    unit: 'Caixa',
    quantity: 12,
    minQuantity: 5,
    unitCost: 38.90,
    supplier: 'Dental Cremer',
    notes: 'Caixa com 100 unidades — Armário A1',
    movements: [
      { type: 'entrada', quantity: 16, reason: 'Reposição mensal de estoque', daysBack: 22 },
      { type: 'saida',   quantity: 4,  reason: 'Uso em atendimentos clínicos', daysBack: 6 },
    ],
  },
  {
    name: 'Anestésico Lidocaína 2% c/ Epinefrina',
    category: 'Anestésicos',
    unit: 'Caixa',
    quantity: 3,
    minQuantity: 4,
    unitCost: 92.50,
    supplier: 'DFL Odontologia',
    notes: 'Caixa com 50 tubetes — Estoque abaixo do mínimo',
    movements: [
      { type: 'entrada', quantity: 6, reason: 'Compra fornecedor DFL', daysBack: 25 },
      { type: 'saida',   quantity: 3, reason: 'Procedimentos cirúrgicos e restaurações', daysBack: 4 },
    ],
  },
  {
    name: 'Resina Composta Z350 XT (Cor A2)',
    category: 'Restauradores',
    unit: 'Tubo',
    quantity: 6,
    minQuantity: 3,
    unitCost: 145.00,
    supplier: '3M Oral Care',
    notes: 'Seringa 4g — Gaveta 2',
    movements: [
      { type: 'entrada', quantity: 8, reason: 'Pedido trimestral 3M', daysBack: 28 },
      { type: 'saida',   quantity: 2, reason: 'Restaurações estéticas', daysBack: 9 },
    ],
  },
  {
    name: 'Ácido Fosfórico 37% Gel',
    category: 'Restauradores',
    unit: 'Tubo',
    quantity: 2,
    minQuantity: 3,
    unitCost: 18.50,
    supplier: 'FGM Dental',
    notes: 'Seringa 2,5ml — Incluir na próxima compra',
    movements: [
      { type: 'entrada', quantity: 5, reason: 'Compra inicial', daysBack: 21 },
      { type: 'saida',   quantity: 3, reason: 'Uso em condicionamento ácido', daysBack: 5 },
    ],
  },
  {
    name: 'Máscara Cirúrgica Tripla Descartável',
    category: 'Descartáveis',
    unit: 'Caixa',
    quantity: 9,
    minQuantity: 4,
    unitCost: 22.00,
    supplier: 'Dental Speed',
    notes: 'Caixa com 50 unidades',
    movements: [
      { type: 'entrada', quantity: 12, reason: 'Reposição de EPIs', daysBack: 19 },
      { type: 'saida',   quantity: 3,  reason: 'Consumo da equipe clínica', daysBack: 3 },
    ],
  },
  {
    name: 'Broca Diamantada Esférica 1014',
    category: 'Instrumentos',
    unit: 'Unidade',
    quantity: 15,
    minQuantity: 5,
    unitCost: 14.90,
    supplier: 'KG Sorensen',
    notes: 'Alta rotação — Esterilizadas',
    movements: [
      { type: 'entrada', quantity: 20, reason: 'Compra de instrumentais', daysBack: 27 },
      { type: 'saida',   quantity: 5,  reason: 'Descarte por desgaste', daysBack: 8 },
    ],
  },
  {
    name: 'Sugador Descartável Odontológico',
    category: 'Descartáveis',
    unit: 'Pacote',
    quantity: 0,
    minQuantity: 4,
    unitCost: 16.80,
    supplier: 'Dental Cremer',
    notes: 'Pacote com 40 unidades — Reposição urgente',
    movements: [
      { type: 'entrada', quantity: 5, reason: 'Compra anterior', daysBack: 24 },
      { type: 'saida',   quantity: 5, reason: 'Uso diário no consultório', daysBack: 2 },
    ],
  },
  {
    name: 'Água Destilada para Autoclave',
    category: 'Esterilização',
    unit: 'Litro',
    quantity: 10,
    minQuantity: 5,
    unitCost: 9.50,
    supplier: 'BioClean Lab',
    notes: 'Sala de esterilização',
    movements: [
      { type: 'entrada', quantity: 15, reason: 'Abastecimento mensal', daysBack: 16 },
      { type: 'saida',   quantity: 5,  reason: 'Ciclos de autoclave', daysBack: 1 },
    ],
  },
]

async function main() {
  console.log('Limpando dados antigos...')
  await prisma.stockMovement.deleteMany()
  await prisma.material.deleteMany()
  await prisma.payment.deleteMany()
  await prisma.expense.deleteMany()
  await prisma.patient.deleteMany()

  console.log('Criando pacientes...')
  const createdPatients = []
  for (const p of patients) {
    const patient = await prisma.patient.create({ data: p })
    createdPatients.push(patient)
  }

  console.log('Criando pagamentos...')
  // gera pagamentos distribuídos no mês atual e últimos 5 meses
  let paySeq = 0
  for (const bucket of monthlyPaymentTemplates) {
    for (let idx = 0; idx < bucket.amounts.length; idx++) {
      const patient = createdPatients[paySeq % createdPatients.length]
      await prisma.payment.create({
        data: {
          patientId: patient.id,
          amount: bucket.amounts[idx],
          method: methods[paySeq % methods.length],
          date: makeDate(bucket.monthsBack, Math.max(1, 26 - idx * 2)),
        },
      })
      paySeq++
    }
  }

  console.log('Criando despesas...')
  for (const e of expenses) {
    await prisma.expense.create({ data: e })
  }

  console.log('Criando materiais e movimentações de estoque...')
  for (const item of materials) {
    const { movements, ...materialData } = item
    const material = await prisma.material.create({ data: materialData })
    for (const mov of movements) {
      await prisma.stockMovement.create({
        data: {
          materialId: material.id,
          type: mov.type,
          quantity: mov.quantity,
          reason: mov.reason,
          createdAt: daysAgo(mov.daysBack),
        },
      })
    }
  }

  const [totalPat, totalP, totalE, totalM, totalMov] = await Promise.all([
    prisma.patient.count(),
    prisma.payment.count(),
    prisma.expense.count(),
    prisma.material.count(),
    prisma.stockMovement.count(),
  ])
  console.log(
    `\nPronto! ${totalPat} pacientes, ${totalP} pagamentos, ${totalE} despesas, ${totalM} materiais e ${totalMov} movimentações de estoque.`
  )
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
