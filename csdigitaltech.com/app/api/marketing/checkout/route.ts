import { NextResponse } from 'next/server'
import {
  createMarketingPaymentLink,
  marketingCheckoutSchema,
  pricePlan,
} from '@/lib/marketing-plan-order'
import { getRequestOrigin, isSquareConfigured } from '@/lib/square'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const parsed = marketingCheckoutSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check your details.' },
      { status: 400 },
    )
  }

  let priced
  try {
    priced = pricePlan(parsed.data.planId)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Please check your plan.' },
      { status: 400 },
    )
  }

  if (!isSquareConfigured()) {
    console.error('[square] SQUARE_ACCESS_TOKEN or SQUARE_LOCATION_ID is not configured')
    return NextResponse.json(
      { error: 'Online payments are temporarily unavailable. Please contact us.' },
      { status: 503 },
    )
  }

  try {
    const checkout = await createMarketingPaymentLink({
      checkout: parsed.data,
      priced,
      origin: getRequestOrigin(request),
    })
    return NextResponse.json({ url: checkout.url, orderId: checkout.orderId, total: priced.total })
  } catch (error) {
    console.error('[square] Failed to create payment link', error)
    return NextResponse.json(
      { error: 'We could not start Square checkout. Please try again in a moment.' },
      { status: 500 },
    )
  }
}
