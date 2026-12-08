import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { isDemoFallbackEnabled, searchDemoPatients } from '@/lib/demo-store'
import { getVisiblePatientCpf } from '@/lib/patient-cpf'

const MIN_QUERY_LENGTH = 2
const MAX_RESULTS = 8

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const query = searchParams.get('q')?.trim() ?? ''

  if (query.length < MIN_QUERY_LENGTH) {
    return NextResponse.json([])
  }

  if (isDemoFallbackEnabled()) {
    return NextResponse.json(searchDemoPatients(query))
  }

  const patients = await prisma.patient.findMany({
    where: { name: { contains: query, mode: 'insensitive' } },
    orderBy: { createdAt: 'desc' },
    take: 30
  })

  // O mesmo paciente pode existir mais de uma vez quando foi salvo sem CPF,
  // então deduplicamos por nome + CPF visível antes de responder.
  const seen = new Set<string>()
  const results: { id: string; name: string; cpf: string }[] = []
  for (const patient of patients) {
    const cpf = getVisiblePatientCpf(patient.cpf)
    const key = `${patient.name.trim().toLowerCase()}|${cpf}`
    if (seen.has(key)) continue
    seen.add(key)
    results.push({ id: patient.id.toString(), name: patient.name, cpf })
    if (results.length >= MAX_RESULTS) break
  }

  return NextResponse.json(results)
}
