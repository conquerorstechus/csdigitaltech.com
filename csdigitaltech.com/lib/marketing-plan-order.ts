import { z } from 'zod'
import { getMarketingPackage, PLAN_CRM } from '@/components/marketing/plan-builder/plan-config'
import {
  MARKETING_PLAN_PRODUCT,
  getSquareLocationId,
  squareRequest,
} from '@/lib/square'

export const marketingCheckoutSchema = z.object({
  fullName: z.string().trim().min(1, 'Please enter your name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(200),
  phoneNumber: z.string().trim().min(7, 'Please enter a phone number.').max(40),
  message: z.string().trim().max(2000).optional(),
  planId: z.string().trim().min(1, 'Please choose a plan.'),
})

export type MarketingCheckoutRequest = z.infer<typeof marketingCheckoutSchema>

export type PricedPlanLine = {
  name: string
  quantityLabel: string
  price: number
}

export type PricedPlanOrder = {
  lines: PricedPlanLine[]
  total: number
  totalCents: number
}

export type PaidMarketingOrder = {
  orderId: string
  paymentId: string
  fullName: string
  email: string
  phoneNumber: string
  message?: string
  paidAt: string
  lines: PricedPlanLine[]
  total: number
}

type SquareMoney = { amount?: number; currency?: string }

type SquarePayment = {
  id?: string
  status?: string
  order_id?: string
  location_id?: string
  created_at?: string
  buyer_email_address?: string
  amount_money?: SquareMoney
}

type SquareOrder = {
  id?: string
  location_id?: string
  state?: string
  metadata?: Record<string, string>
  line_items?: Array<{
    name?: string
    note?: string
    total_money?: SquareMoney
    base_price_money?: SquareMoney
  }>
  tenders?: Array<{ id?: string; payment_id?: string }>
  total_money?: SquareMoney
}

export function pricePlan(planId: string): PricedPlanOrder {
  const plan = getMarketingPackage(planId)
  if (!plan) throw new Error('Please choose a valid plan.')

  const lines = [
    {
      name: `${plan.name} plan`,
      quantityLabel: plan.includes.join('; '),
      price: plan.price,
    },
    {
      name: PLAN_CRM.name,
      quantityLabel: PLAN_CRM.detail,
      price: PLAN_CRM.price,
    },
  ]

  return {
    lines,
    total: plan.price,
    totalCents: Math.round(plan.price * 100),
  }
}

function toE164(phone: string): string | undefined {
  const digits = phone.replace(/\D/g, '')
  if (digits.length === 10) return `+1${digits}`
  if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`
  if (phone.trim().startsWith('+') && digits.length >= 10 && digits.length <= 15) return `+${digits}`
  return undefined
}

function metadataValue(value: string, max = 255): string {
  return value.trim().slice(0, max)
}

export async function createMarketingPaymentLink(input: {
  checkout: MarketingCheckoutRequest
  priced: PricedPlanOrder
  origin: string
}): Promise<{ url: string; orderId: string }> {
  const locationId = getSquareLocationId()
  const { checkout, priced, origin } = input
  const phone = toE164(checkout.phoneNumber)

  const created = await squareRequest<{
    payment_link?: { id?: string; version?: number; order_id?: string; url?: string; long_url?: string }
  }>('/v2/online-checkout/payment-links', {
    method: 'POST',
    body: JSON.stringify({
      idempotency_key: crypto.randomUUID(),
      description: 'Cornerstone Digital marketing plan',
      payment_note: metadataValue(
        `${checkout.fullName} · ${checkout.email} · ${checkout.phoneNumber}${
          checkout.message ? ` · ${checkout.message}` : ''
        }`,
        500,
      ),
      order: {
        location_id: locationId,
        reference_id: MARKETING_PLAN_PRODUCT,
        metadata: {
          product: MARKETING_PLAN_PRODUCT,
          customer_name: metadataValue(checkout.fullName),
          customer_email: metadataValue(checkout.email),
          customer_phone: metadataValue(checkout.phoneNumber),
          customer_message: metadataValue(checkout.message ?? ''),
          plan_id: metadataValue(checkout.planId),
        },
        line_items: priced.lines
          .filter((line) => line.price > 0)
          .map((line) => ({
            name: line.name,
            quantity: '1',
            note: metadataValue(line.quantityLabel, 500),
            base_price_money: {
              amount: Math.round(line.price * 100),
              currency: 'USD',
            },
          })),
        fulfillments: [
          {
            type: 'DIGITAL',
            state: 'PROPOSED',
            digital_details: {
              recipient: {
                display_name: checkout.fullName,
                email_address: checkout.email,
                ...(phone ? { phone_number: phone } : {}),
              },
            },
          },
        ],
      },
      checkout_options: {
        redirect_url: `${origin}/marketing/checkout/success`,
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
      },
      pre_populated_data: {
        buyer_email: checkout.email,
        ...(phone ? { buyer_phone_number: phone } : {}),
      },
    }),
  })

  const paymentLink = created.payment_link
  const orderId = paymentLink?.order_id
  const checkoutUrl = paymentLink?.url || paymentLink?.long_url
  if (!paymentLink?.id || !orderId || !checkoutUrl) {
    throw new Error('Square did not return a checkout URL')
  }

  // Sandbox redirects often omit Square query params, so the order id is added
  // to our own success URL after Square creates the order.
  if (paymentLink.version != null) {
    try {
      await squareRequest(`/v2/online-checkout/payment-links/${paymentLink.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          payment_link: {
            version: paymentLink.version,
            checkout_options: {
              redirect_url: `${origin}/marketing/checkout/success?order_id=${encodeURIComponent(orderId)}`,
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
            },
          },
        }),
      })
    } catch (error) {
      console.error('[square] Could not attach order id to the success URL', error)
    }
  }

  return { url: checkoutUrl, orderId }
}

async function retrievePayment(paymentId: string): Promise<SquarePayment | null> {
  try {
    const body = await squareRequest<{ payment?: SquarePayment }>(`/v2/payments/${paymentId}`)
    return body.payment ?? null
  } catch {
    return null
  }
}

async function retrieveOrder(orderId: string): Promise<SquareOrder | null> {
  try {
    const body = await squareRequest<{ order?: SquareOrder }>(`/v2/orders/${orderId}`)
    return body.order ?? null
  } catch {
    return null
  }
}

function paidLinesFromOrder(order: SquareOrder): PricedPlanLine[] {
  return (order.line_items ?? []).map((item) => ({
    name: item.name ?? 'Plan item',
    quantityLabel: item.note ?? '',
    price: (item.total_money?.amount ?? item.base_price_money?.amount ?? 0) / 100,
  }))
}

export async function loadPaidMarketingOrder(input: {
  orderId?: string
  paymentId?: string
}): Promise<PaidMarketingOrder | null> {
  const paymentId = input.paymentId?.trim()
  const orderId = input.orderId?.trim()
  if (!paymentId && !orderId) return null
  if (paymentId && !/^[A-Za-z0-9_-]{8,192}$/.test(paymentId)) return null
  if (orderId && !/^[A-Za-z0-9_-]{8,192}$/.test(orderId)) return null

  let payment = paymentId ? await retrievePayment(paymentId) : null
  let order = orderId ? await retrieveOrder(orderId) : null

  if (!order && payment?.order_id) order = await retrieveOrder(payment.order_id)
  if (!payment && order) {
    const tenderId = order.tenders?.find((tender) => tender.payment_id || tender.id)
    const resolvedPaymentId = tenderId?.payment_id || tenderId?.id
    if (resolvedPaymentId) payment = await retrievePayment(resolvedPaymentId)
  }

  if (!payment?.id || payment.status !== 'COMPLETED' || !order?.id) return null
  if (payment.order_id && payment.order_id !== order.id) return null
  if (order.location_id && order.location_id !== getSquareLocationId()) return null
  if (order.metadata?.product !== MARKETING_PLAN_PRODUCT) return null

  const lines = paidLinesFromOrder(order)
  if (lines.length === 0) {
    lines.push({
      name: PLAN_CRM.name,
      quantityLabel: PLAN_CRM.detail,
      price: 0,
    })
  } else if (!lines.some((line) => line.name === PLAN_CRM.name)) {
    lines.push({
      name: PLAN_CRM.name,
      quantityLabel: PLAN_CRM.detail,
      price: PLAN_CRM.price,
    })
  }

  return {
    orderId: order.id,
    paymentId: payment.id,
    fullName: order.metadata?.customer_name ?? '',
    email: order.metadata?.customer_email || payment.buyer_email_address || '',
    phoneNumber: order.metadata?.customer_phone ?? '',
    message: order.metadata?.customer_message || undefined,
    paidAt: payment.created_at ?? new Date().toISOString(),
    lines,
    total: (order.total_money?.amount ?? payment.amount_money?.amount ?? 0) / 100,
  }
}

export async function forwardPaidMarketingOrder(order: PaidMarketingOrder): Promise<void> {
  const target =
    process.env.MARKETING_LEAD_WEBHOOK_URL ||
    process.env.NEXT_PUBLIC_LEAD_WEBHOOK_URL ||
    process.env.NEXT_PUBLIC_WEBHOOK_URL
  if (!target) {
    console.warn('[square] No marketing lead webhook configured; paid order was not forwarded')
    return
  }

  const response = await fetch(target, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      formType: 'qoutegen-backend-pricing',
      source: 'checkout/square',
      paymentStatus: 'paid',
      orderId: order.orderId,
      paymentId: order.paymentId,
      fullName: order.fullName,
      email: order.email,
      phoneNumber: order.phoneNumber,
      message: order.message ?? '',
      cartLines: order.lines,
      subtotal: order.total,
      submittedAt: order.paidAt,
    }),
  })
  if (!response.ok) throw new Error(`Lead webhook responded with ${response.status}`)
}
