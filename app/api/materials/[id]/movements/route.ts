import { NextResponse } from 'next/server'
import { z } from 'zod'
import { Prisma } from '@/lib/generated/prisma'
import prisma from '@/lib/prisma'
import { isDemoFallbackEnabled, recordDemoMovement } from '@/lib/demo-store'
import { MAX_STOCK_QUANTITY } from '@/lib/amount'
import { serializeMaterial, serializeMovement } from '@/lib/materials'

const movementSchema = z.object({
  type: z.enum(['entrada', 'saida']),
  quantity: z.number().positive().max(MAX_STOCK_QUANTITY),
  reason: z.string().trim().default('')
})

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const materialId = Number(id)
  if (Number.isNaN(materialId)) {
    return NextResponse.json({ message: 'ID inválido' }, { status: 400 })
  }

  const body = await req.json()
  const parse = movementSchema.safeParse(body)
  if (!parse.success) {
    return NextResponse.json({ message: 'Entrada inválida' }, { status: 400 })
  }

  const { type, quantity, reason } = parse.data

  if (isDemoFallbackEnabled()) {
    const result = recordDemoMovement(materialId, { type, quantity, reason })
    if ('error' in result) {
      if (result.error === 'not_found') {
        return NextResponse.json({ message: 'Material não encontrado' }, { status: 404 })
      }
      return NextResponse.json(
        { message: `Estoque insuficiente. Disponível: ${result.available}` },
        { status: 409 }
      )
    }
    return NextResponse.json(result)
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const material = await tx.material.findUnique({ where: { id: materialId } })
      if (!material) {
        return { error: 'not_found' as const }
      }

      const delta = type === 'entrada' ? quantity : -quantity
      const newQuantity = material.quantity + delta

      if (newQuantity < 0) {
        return { error: 'insufficient' as const, available: material.quantity }
      }

      const movement = await tx.stockMovement.create({
        data: { materialId, type, quantity, reason }
      })

      const updated = await tx.material.update({
        where: { id: materialId },
        data: { quantity: newQuantity }
      })

      return { material: updated, movement }
    })

    if ('error' in result) {
      if (result.error === 'not_found') {
        return NextResponse.json({ message: 'Material não encontrado' }, { status: 404 })
      }
      return NextResponse.json(
        { message: `Estoque insuficiente. Disponível: ${result.available}` },
        { status: 409 }
      )
    }

    return NextResponse.json({
      material: serializeMaterial(result.material),
      movement: serializeMovement(result.movement)
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return NextResponse.json({ message: 'Material não encontrado' }, { status: 404 })
    }
    throw error
  }
}
