import { NextResponse } from 'next/server'
import { z } from 'zod'
import { Prisma } from '@/lib/generated/prisma'
import prisma from '@/lib/prisma'
import { deleteDemoMaterial, isDemoFallbackEnabled, updateDemoMaterial } from '@/lib/demo-store'
import { MAX_STOCK_QUANTITY } from '@/lib/amount'
import { serializeMaterial } from '@/lib/materials'

const materialUpdateSchema = z.object({
  name: z.string().min(1),
  category: z.string().trim().default('Geral'),
  unit: z.string().trim().default('Unidade'),
  quantity: z.number().min(0).max(MAX_STOCK_QUANTITY),
  minQuantity: z.number().min(0).max(MAX_STOCK_QUANTITY).default(0),
  unitCost: z.number().min(0).max(MAX_STOCK_QUANTITY).default(0),
  supplier: z.string().trim().default(''),
  notes: z.string().trim().default('')
})

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const materialId = Number(id)
  if (Number.isNaN(materialId)) {
    return NextResponse.json({ message: 'ID inválido' }, { status: 400 })
  }

  const body = await req.json()
  const parse = materialUpdateSchema.safeParse(body)
  if (!parse.success) {
    return NextResponse.json({ message: 'Entrada inválida' }, { status: 400 })
  }

  const data = parse.data

  if (isDemoFallbackEnabled()) {
    const updated = updateDemoMaterial(materialId, {
      name: data.name,
      category: data.category || 'Geral',
      unit: data.unit || 'Unidade',
      quantity: data.quantity,
      minQuantity: data.minQuantity,
      unitCost: data.unitCost,
      supplier: data.supplier,
      notes: data.notes
    })
    if (!updated) {
      return NextResponse.json({ message: 'Material não encontrado' }, { status: 404 })
    }
    return NextResponse.json(updated)
  }

  try {
    const material = await prisma.material.update({
      where: { id: materialId },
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
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return NextResponse.json({ message: 'Material não encontrado' }, { status: 404 })
    }
    throw error
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const materialId = Number(id)
  if (Number.isNaN(materialId)) {
    return NextResponse.json({ message: 'ID inválido' }, { status: 400 })
  }

  if (isDemoFallbackEnabled()) {
    const deleted = deleteDemoMaterial(materialId)
    if (!deleted) {
      return NextResponse.json({ message: 'Material não encontrado' }, { status: 404 })
    }
    return NextResponse.json({ success: true })
  }

  try {
    await prisma.material.delete({ where: { id: materialId } })
    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return NextResponse.json({ message: 'Material não encontrado' }, { status: 404 })
    }
    throw error
  }
}
