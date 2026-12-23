import Link from 'next/link'
import { AlertTriangle, CheckCircle2 } from 'lucide-react'
import { forwardPaidMarketingOrder, loadPaidMarketingOrder } from '@/lib/marketing-plan-order'
import { isSquareConfigured } from '@/lib/square'
import { ClearCheckoutStorage } from './clear-checkout-storage'
import { SuccessRecovery } from './success-recovery'

export const dynamic = 'force-dynamic'

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{
    order_id?: string
    orderId?: string
    transactionId?: string
  }>
}) {
  const params = await searchParams
  const orderId = params.order_id || params.orderId
  const paymentId = params.transactionId

  if (!orderId && !paymentId) {
    return <SuccessRecovery />
  }

  const order =
    isSquareConfigured() ? await loadPaidMarketingOrder({ orderId, paymentId }) : null

  if (order && !process.env.SQUARE_WEBHOOK_SIGNATURE_KEY) {
    try {
      await forwardPaidMarketingOrder(order)
    } catch (error) {
      console.error('[square] Paid order confirmed, but lead forwarding failed', error)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="pt-12 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg mx-auto text-center">
          {order ? (
            <>
              <ClearCheckoutStorage />
              <div className="mb-6 flex justify-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
                  <CheckCircle2 className="h-9 w-9" strokeWidth={2} aria-hidden />
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">Payment received</h1>
              <p className="text-base text-[#6B7280] mb-10">
                Thank you. Square confirmed your first month, and our team will reach out shortly.
              </p>

              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm text-left p-6 sm:p-8 space-y-6">
                <div className="space-y-3 text-sm">
                  <h2 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">Your details</h2>
                  <dl className="space-y-2 text-gray-900">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#6B7280]">Name</dt>
                      <dd className="font-medium text-right">{order.fullName}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#6B7280]">Email</dt>
                      <dd className="font-medium text-right break-all">{order.email}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#6B7280]">Phone</dt>
                      <dd className="font-medium text-right">{order.phoneNumber}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#6B7280]">Paid</dt>
                      <dd className="font-medium text-right">
                        {new Date(order.paidAt).toLocaleDateString('en-US')}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="border-t border-slate-100 pt-6 space-y-3">
                  <h2 className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">Selected services</h2>
                  <ul className="space-y-3">
                    {order.lines.map((item, i) => (
                      <li key={`${item.name}-${i}`} className="text-sm">
                        <p className="font-semibold text-gray-900">
                          {item.name}
                          <span className="text-[#F00084] tabular-nums">
                            {' '}
                            – {item.price === 0 ? 'Included' : `$${item.price.toFixed(2)}`}
                          </span>
                        </p>
                        {item.quantityLabel ? (
                          <p className="text-xs text-[#6B7280] mt-1">{item.quantityLabel}</p>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <div className="flex justify-between items-baseline gap-4">
                    <span className="text-base font-bold text-gray-900">Amount paid</span>
                    <span className="text-xl font-bold text-[#F00084] tabular-nums">${order.total.toFixed(2)}</span>
                  </div>
                  <p className="text-xs text-[#6B7280] mt-1">USD</p>
                </div>

                {order.message?.trim() ? (
                  <div className="border-t border-slate-100 pt-6 text-sm text-left">
                    <h2 className="text-xs font-semibold uppercase tracking-wide text-[#64748B] mb-2">
                      Additional Notes
                    </h2>
                    <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">{order.message.trim()}</p>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <>
              <div className="mb-6 flex justify-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                  <AlertTriangle className="h-9 w-9" strokeWidth={2} aria-hidden />
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">We couldn’t confirm your payment</h1>
              <p className="text-base text-[#6B7280] mb-10">
                If Square charged your card, your order is safe and we’ll be in touch. Otherwise you can try checkout
                again.
              </p>
            </>
          )}

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/marketing"
              className="inline-flex w-full sm:w-auto justify-center rounded-lg bg-[#F00084] px-8 py-3 font-semibold text-white hover:bg-[#C4006C] transition-colors shadow-sm"
            >
              Return Home
            </Link>
            {!order ? (
              <Link
                href="/marketing/checkout"
                className="inline-flex w-full sm:w-auto justify-center rounded-lg border border-slate-300 px-8 py-3 font-semibold text-gray-800 hover:bg-white transition-colors"
              >
                Back to checkout
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  )
}
