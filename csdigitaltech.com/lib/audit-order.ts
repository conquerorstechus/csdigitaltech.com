import { AUDIT_PRODUCT, type AuditRequest } from '@/lib/audit'
import {
  getSquareLocationId,
  retrieveSquareOrder,
  retrieveSquarePayment,
  squareRequest,
  type SquareOrderSummary,
  type SquarePayment,
} from '@/lib/square'

export type PaidAuditOrder = {
  orderId: string
  paymentId: string
  amountPaid: number
  currency: string
  websiteUrl: string
  name: string
  email: string
  notes: string
  paidAt: string
}

const CHECKOUT_OPTIONS = {
  ask_for_shipping_address: false,
  allow_tipping: false,
  enable_coupon: false,
  accepted_payment_methods: {
    apple_pay: true,
    google_pay: true,
    cash_app_pay: false,
    afterpay_clearpay: false,
    bank_account: false,
  },
}

function metadataValue(value: string, max = 255): string {
  return value.trim().slice(0, max)
}

/** Creates a Square-hosted payment link for the audit and returns its checkout URL. */
export async function createAuditPaymentLink(input: {
  customer: Pick<AuditRequest, 'name' | 'email' | 'notes'>
  websiteUrl: string
  origin: string
}): Promise<{ url: string; orderId: string }> {
  const { customer, websiteUrl, origin } = input
  const successUrl = `${origin}/website-audit/success`

  const created = await squareRequest<{
    payment_link?: { id?: string; version?: number; order_id?: string; url?: string; long_url?: string }
  }>('/v2/online-checkout/payment-links', {
    method: 'POST',
    body: JSON.stringify({
      idempotency_key: crypto.randomUUID(),
      description: AUDIT_PRODUCT.name,
      payment_note: metadataValue(`${AUDIT_PRODUCT.name}: ${websiteUrl} · ${customer.name} · ${customer.email}`, 500),
      order: {
        location_id: getSquareLocationId(),
        reference_id: AUDIT_PRODUCT.key,
        metadata: {
          product: AUDIT_PRODUCT.key,
          website_url: metadataValue(websiteUrl),
          customer_name: metadataValue(customer.name),
          customer_email: metadataValue(customer.email),
          notes: metadataValue(customer.notes ?? ''),
        },
        line_items: [
          {
            name: AUDIT_PRODUCT.name,
            quantity: '1',
            note: metadataValue(`Audit of ${websiteUrl}`, 500),
            base_price_money: {
              amount: AUDIT_PRODUCT.priceCents,
              currency: AUDIT_PRODUCT.currency.toUpperCase(),
            },
          },
        ],
        fulfillments: [
          {
            type: 'DIGITAL',
            state: 'PROPOSED',
            digital_details: {
              recipient: { display_name: customer.name, email_address: customer.email },
            },
          },
        ],
      },
      checkout_options: { ...CHECKOUT_OPTIONS, redirect_url: successUrl },
      pre_populated_data: { buyer_email: customer.email },
    }),
  })

  const link = created.payment_link
  const orderId = link?.order_id
  const url = link?.url || link?.long_url
  if (!link?.id || !orderId || !url) throw new Error('Square did not return a checkout URL')

  // Square doesn't always append its own query params to the redirect (sandbox
  // especially), so add the order id to the success URL once the order exists.
  if (link.version != null) {
    try {
      await squareRequest(`/v2/online-checkout/payment-links/${link.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          payment_link: {
            version: link.version,
            checkout_options: {
              ...CHECKOUT_OPTIONS,
              redirect_url: `${successUrl}?order_id=${encodeURIComponent(orderId)}`,
            },
          },
        }),
      })
    } catch (error) {
      console.error('[square] Could not attach order id to the audit success URL', error)
    }
  }

  return { url, orderId }
}

/**
 * Loads an audit order from Square and returns it only if it's a website-audit order
 * with a COMPLETED payment. Accepts an order id, a payment id, or both.
 */
export async function loadPaidAuditOrder(input: {
  orderId?: string
  paymentId?: string
}): Promise<PaidAuditOrder | null> {
  let order: SquareOrderSummary | null = input.orderId ? await retrieveSquareOrder(input.orderId) : null
  let payment: SquarePayment | null = input.paymentId ? await retrieveSquarePayment(input.paymentId) : null

  if (!order && payment?.order_id) order = await retrieveSquareOrder(payment.order_id)
  if (!payment && order) {
    const tender = order.tenders?.find((t) => t.payment_id || t.id)
    const tenderPaymentId = tender?.payment_id || tender?.id
    if (tenderPaymentId) payment = await retrieveSquarePayment(tenderPaymentId)
  }

  return toPaidAuditOrder(order, payment)
}

/** Same checks as loadPaidAuditOrder for callers that already hold the order and payment. */
export function toPaidAuditOrder(
  order: SquareOrderSummary | null,
  payment: SquarePayment | null,
): PaidAuditOrder | null {
  if (!order?.id || !payment?.id || payment.status !== 'COMPLETED') return null
  if (payment.order_id && payment.order_id !== order.id) return null
  if (order.location_id && order.location_id !== getSquareLocationId()) return null
  if (order.metadata?.product !== AUDIT_PRODUCT.key) return null

  const money = payment.amount_money ?? order.total_money
  return {
    orderId: order.id,
    paymentId: payment.id,
    amountPaid: (money?.amount ?? 0) / 100,
    currency: (money?.currency ?? AUDIT_PRODUCT.currency).toLowerCase(),
    websiteUrl: order.metadata?.website_url ?? '',
    name: order.metadata?.customer_name ?? '',
    email: order.metadata?.customer_email || payment.buyer_email_address || '',
    notes: order.metadata?.notes ?? '',
    paidAt: payment.created_at ?? new Date().toISOString(),
  }
}

/**
 * Forwards a paid audit order to AUDIT_ORDER_WEBHOOK_URL (n8n, Zapier, GHL, ...) so the
 * team can fulfil it. Throws if the receiver rejects it. Receivers should de-duplicate
 * on `orderId`, because Square can deliver the same payment event more than once.
 */
export async function forwardPaidAuditOrder(order: PaidAuditOrder): Promise<void> {
  const target = process.env.AUDIT_ORDER_WEBHOOK_URL
  if (!target) {
    console.warn('[square] AUDIT_ORDER_WEBHOOK_URL is not set; audit order was not forwarded')
    return
  }
  const response = await fetch(target, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ formType: 'website-audit-order', source: 'checkout/square', ...order }),
  })
  if (!response.ok) throw new Error(`Audit order webhook responded with ${response.status}`)
}
