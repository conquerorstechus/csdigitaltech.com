import { NextResponse } from 'next/server'
import { auditRequestSchema, normalizeWebsiteUrl } from '@/lib/audit'
import { createAuditPaymentLink } from '@/lib/audit-order'
import { getRequestOrigin, isSquareConfigured } from '@/lib/square'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Creates a Square payment link for the $10 website audit and returns its checkout URL. */
export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const parsed = auditRequestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check your details.' },
      { status: 400 },
    )
  }

  const { name, email, websiteUrl, notes, company } = parsed.data
  // Honeypot field filled in: almost certainly a bot. Give it no useful feedback.
  if (company) {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }
  const normalizedUrl = normalizeWebsiteUrl(websiteUrl)
  if (!normalizedUrl) {
    return NextResponse.json(
      { error: 'Please enter a valid public website address, e.g. https://example.com.' },
      { status: 400 },
    )
  }

  if (!isSquareConfigured()) {
    console.error('[audit] SQUARE_ACCESS_TOKEN or SQUARE_LOCATION_ID is not configured')
    return NextResponse.json(
      { error: 'Online payments are temporarily unavailable. Please contact us.' },
      { status: 503 },
    )
  }

  try {
    const checkout = await createAuditPaymentLink({
      customer: { name, email, notes },
      websiteUrl: normalizedUrl,
      origin: getRequestOrigin(request),
    })
    return NextResponse.json({ url: checkout.url })
  } catch (error) {
    console.error('[audit] Failed to create Square payment link', error)
    return NextResponse.json(
      { error: 'We could not start checkout. Please try again in a moment.' },
      { status: 500 },
    )
  }
}
