import { NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type Diagnostic = { ok: boolean; stage: string; code: string }

let cached: { expires: number; result: Diagnostic } | undefined
let pending: Promise<Diagnostic> | undefined

async function diagnose(): Promise<Diagnostic> {
  let stage = 'configuration'
  try {
    if (!process.env.DATABASE_URL) {
      return { ok: false, stage, code: 'DATABASE_URL_MISSING' }
    }
    const url = new URL(process.env.DATABASE_URL)
    if (!['postgres:', 'postgresql:'].includes(url.protocol)) {
      return { ok: false, stage, code: 'DATABASE_URL_INVALID' }
    }

    // Import inside the try so missing packages and engine failures are caught.
    stage = 'prisma_import'
    const { default: prisma } = await import('@/lib/prisma')
    stage = 'database_query'
    await prisma.$queryRaw`SELECT 1`
    return { ok: true, stage, code: 'DATABASE_OK' }
  } catch (error: unknown) {
    const details = error as { code?: unknown; errorCode?: unknown; message?: unknown } | null
    const candidate = details?.code ?? details?.errorCode
    const message = typeof details?.message === 'string' ? details.message : ''
    // Never return raw errors: they can contain connection URLs or credentials.
    let code = 'UNCLASSIFIED_ERROR'
    if (typeof candidate === 'string' && /^P\d{4}$/.test(candidate)) {
      code = candidate
    } else if (/can't reach database server/i.test(message)) {
      code = 'DATABASE_UNREACHABLE'
    } else if (/authentication failed/i.test(message)) {
      code = 'DATABASE_AUTH_FAILED'
    } else if (/timed out fetching a new connection/i.test(message)) {
      code = 'DATABASE_POOL_TIMEOUT'
    } else if (/cannot find module|module not found|failed to load external module/i.test(message)) {
      code = 'MODULE_MISSING'
    } else if (/query engine|libssl|openssl|unable to require|could not locate/i.test(message)) {
      code = 'PRISMA_ENGINE_ERROR'
    } else if (stage === 'configuration') {
      code = 'DATABASE_URL_INVALID'
    }
    return { ok: false, stage, code }
  }
}

export async function GET() {
  // Share concurrent checks and limit repeated database work per process.
  if (!cached || cached.expires < Date.now()) {
    pending ??= diagnose().then(result => {
      cached = { result, expires: Date.now() + 15_000 }
      return result
    }).finally(() => { pending = undefined })
    await pending
  }
  const result = cached!.result
  return NextResponse.json(result, {
    status: result.ok ? 200 : 503,
    headers: { 'Cache-Control': 'no-store' },
  })
}
