import { NextRequest, NextResponse } from 'next/server'
import { createHmac } from 'node:crypto'
import { z } from 'zod'
import { services, budgets, validateDraft, selectedDetails, type QuoteDraft } from '@/lib/quote-draft'
import { intakeEnabled } from '@/lib/quote-intake-config'

export const runtime = 'nodejs'
const optional = (max: number) => z.string().trim().max(max).optional().default('')
const serviceIds = services.map(s => s.id) as [QuoteDraft['services'][number], ...QuoteDraft['services'][number][]]
const schema = z.object({
  requestId: z.string().uuid(), websiteTrap: z.string().max(200).optional().default(''),
  draft: z.object({
    company: optional(180), contact: z.string().trim().min(1).max(180),
    email: optional(254), whatsapp: optional(30), services: z.array(z.enum(serviceIds)).min(1).max(8).refine(a => new Set(a).size === a.length),
    details: z.string().trim().min(1).max(3000), budget: z.enum(budgets), deadline: optional(180),
    privacyAcknowledged: z.literal(true), nfcQuantity: optional(6), nfcFormat: optional(100), nfcPurpose: optional(100),
    websiteType: optional(100), websiteExisting: optional(250), emailAccounts: optional(30),
    workflow: optional(400), digitalGoal: optional(400), dataSource: optional(400),
  }).strict(),
}).strict()
function respond(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}
export async function POST(request: NextRequest) {
  if (!intakeEnabled()) return respond(503, { error: 'Integração indisponível.' })
  const origin = request.headers.get('origin')
  if (!origin || origin !== request.nextUrl.origin) return respond(403, { error: 'Origem inválida.' })
  if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return respond(415, { error: 'Formato inválido.' })
  if (Number(request.headers.get('content-length') || 0) > 16000) return respond(413, { error: 'Solicitação muito longa.' })
  let parsed: z.infer<typeof schema>
  try {
    const raw = await request.text()
    if (Buffer.byteLength(raw, 'utf8') > 16000) return respond(413, { error: 'Solicitação muito longa.' })
    const result = schema.safeParse(JSON.parse(raw))
    if (!result.success) return respond(400, { error: 'Campos inválidos.' })
    parsed = result.data
  } catch { return respond(400, { error: 'Dados inválidos.' }) }
  const draft = parsed.draft
  if (parsed.websiteTrap || validateDraft(draft).length) return respond(400, { error: 'Confira os campos.' })
  const secret = process.env.QUOTE_SHARED_SECRET!
  const url = process.env.QUOTE_SCRIPT_URL!
  // Vercel sets x-forwarded-for; never store the raw IP. Unknown origins share a conservative bucket.
  const ip = request.headers.get('x-vercel-forwarded-for') || request.headers.get('x-forwarded-for') || 'unknown'
  const day = new Date().toISOString().slice(0, 10)
  const originHash = createHmac('sha256', secret).update('rate:' + day + ':' + ip.split(',')[0].trim()).digest('hex')
  const data = {
    company: draft.company, contact: draft.contact, email: draft.email, whatsapp: draft.whatsapp,
    services: services.filter(s => draft.services.includes(s.id)).map(s => s.label).join('; '),
    details: [draft.details, ...selectedDetails(draft).map(([label,value]) => label + ': ' + value)].join('\n'),
    budget: draft.budget, deadline: draft.deadline, privacyAcknowledged: true,
  }
  const payload = JSON.stringify({ requestId: parsed.requestId, data, originHash, timestamp: Date.now() })
  const signature = createHmac('sha256', secret).update(payload).digest('hex')
  try {
    const upstream = await fetch(url, {
      method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payload, signature }), cache: 'no-store', signal: AbortSignal.timeout(20000),
    })
    const result = await upstream.json()
    if (upstream.ok && result.ok === true && /^SOL-\d{4}-\d{4,}$/.test(result.protocol || '')) return respond(200, { protocol: result.protocol })
    if (result.code === 'RATE_LIMIT') return respond(429, { error: 'Limite de tentativas atingido.' })
    if (result.code === 'CONFLICT') return respond(409, { error: 'Solicitação conflitante.' })
    return respond(503, { error: 'Envio não confirmado.' })
  } catch { return respond(503, { error: 'Envio não confirmado.' }) }
}
