import { NextResponse } from 'next/server'
import { z } from 'zod'
import prisma from '@/lib/prisma'
import { createDemoMaterial, isDemoFallbackEnabled, listDemoMaterials } from '@/lib/demo-store'
import { MAX_STOCK_QUANTITY } from '@/lib/amount'
import { serializeMaterial } from '@/lib/materials'

const materialSchema = z.object({
  name: z.string().min(1),
  category: z.string().trim().default('Geral'),
  unit: z.string().trim().default('Unidade'),
  quantity: z.number().min(0).max(MAX_STOCK_QUANTITY),
  minQuantity: z.number().min(0).max(MAX_STOCK_QUANTITY).default(0),
  unitCost: z.number().min(0).max(MAX_STOCK_QUANTITY).default(0),
  supplier: z.string().trim().default(''),
  notes: z.string().trim().default('')
})

export async function GET() {
  if (isDemoFallbackEnabled()) {
    return NextResponse.json(listDemoMaterials())
  }

  const materials = await prisma.material.findMany({
    orderBy: [{ name: 'asc' }]
  })

  return NextResponse.json(materials.map(serializeMaterial))
}

export async function POST(req: Request) {
  const body = await req.json()
  const parse = materialSchema.safeParse(body)

  if (!parse.success) {
    return NextResponse.json({ message: 'Entrada inválida' }, { status: 400 })
  }

  const data = parse.data
  if (isDemoFallbackEnabled()) {
    return NextResponse.json(
      createDemoMaterial({
        name: data.name,
        category: data.category || 'Geral',
        unit: data.unit || 'Unidade',
        quantity: data.quantity,
        minQuantity: data.minQuantity,
        unitCost: data.unitCost,
        supplier: data.supplier,
        notes: data.notes
      })
    )
  }
  const material = await prisma.material.create({
    data: {
      name: data.name,
      category: data.category || 'Geral',
      unit: data.unit || 'Unidade',
      quantity: data.quantity,
      minQuantity: data.minQuantity,
      unitCost: data.unitCost,
      supplier: data.supplier,
      notes: data.notes
    }
  })

  return NextResponse.json(serializeMaterial(material))
}
