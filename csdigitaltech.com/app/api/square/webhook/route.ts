import { NextResponse } from 'next/server'
import { forwardPaidMarketingOrder, loadPaidMarketingOrder } from '@/lib/marketing-plan-order'
import { AUDIT_PRODUCT } from '@/lib/audit'
import { forwardPaidAuditOrder, toPaidAuditOrder } from '@/lib/audit-order'
import {
  MARKETING_PLAN_PRODUCT,
  isSquareConfigured,
  retrieveSquareOrder,
  retrieveSquarePayment,
  verifySquareWebhookSignature,
} from '@/lib/square'
import { SITE_URL } from '@/lib/site'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type SquareWebhookEvent = {
  type?: string
  data?: {
    object?: {
      payment?: {
        id?: string
        status?: string
        order_id?: string
      }
    }
  }
}

function notificationUrl(): string {
  return (
    process.env.SQUARE_WEBHOOK_NOTIFICATION_URL?.trim() || `${SITE_URL.replace(/\/$/, '')}/api/square/webhook`
  )
}

export async function POST(request: Request) {
  const payload = await request.text()
  const signature = request.headers.get('x-square-hmacsha256-signature')

  if (!verifySquareWebhookSignature(payload, signature, notificationUrl())) {
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 400 })
  }

  let event: SquareWebhookEvent
  try {
    event = JSON.parse(payload) as SquareWebhookEvent
  } catch {
    return NextResponse.json({ error: 'Invalid payload.' }, { status: 400 })
  }

  if (event.type !== 'payment.updated' && event.type !== 'payment.created') {
    return NextResponse.json({ received: true })
  }

  const payment = event.data?.object?.payment
  if (!payment?.id || payment.status !== 'COMPLETED' || !isSquareConfigured()) {
    return NextResponse.json({ received: true })
  }

  // One order lookup tells us which product was bought, so each paid order is
  // handled by exactly one flow.
  const squareOrder = payment.order_id ? await retrieveSquareOrder(payment.order_id) : null
  if (!squareOrder) {
    // Can't tell what was bought. Fail so Square retries the delivery.
    console.error('[square-webhook] Could not load order for payment', payment.id)
    return NextResponse.json({ error: 'Order lookup failed.' }, { status: 500 })
  }

  try {
    if (squareOrder.metadata?.product === AUDIT_PRODUCT.key) {
      const fullPayment = await retrieveSquarePayment(payment.id)
      const auditOrder = toPaidAuditOrder(squareOrder, fullPayment)
      if (!auditOrder) return NextResponse.json({ received: true })
      console.info('[square-webhook] Website audit paid', auditOrder.orderId, auditOrder.websiteUrl)
      await forwardPaidAuditOrder(auditOrder)
      return NextResponse.json({ received: true })
    }

    if (squareOrder.metadata?.product !== MARKETING_PLAN_PRODUCT) {
      return NextResponse.json({ received: true })
    }

    const order = await loadPaidMarketingOrder({
      paymentId: payment.id,
      orderId: payment.order_id,
    })
    if (!order) return NextResponse.json({ received: true })

    console.info('[square-webhook] Marketing plan paid', MARKETING_PLAN_PRODUCT, order.paymentId)
    await forwardPaidMarketingOrder(order)
  } catch (error) {
    console.error('[square-webhook] Failed to forward paid order', error)
    return NextResponse.json({ error: 'Failed to forward order.' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}
