'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { usePersistedCheckoutCart } from '@/hooks/marketing/use-persisted-checkout-cart'
import { buildPlanCartLines, readPlanId } from '@/components/marketing/plan-builder/plan-cart'
import {
  MARKETING_PACKAGES,
  formatMoney,
  getMarketingPackage,
} from '@/components/marketing/plan-builder/plan-config'

export function CheckoutPageContent() {
  const router = useRouter()
  const { lines, setLines, hydrated } = usePersistedCheckoutCart()
  const [planId, setPlanId] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!hydrated || ready) return
    setPlanId(readPlanId(lines))
    setReady(true)
  }, [hydrated, ready, lines])

  useEffect(() => {
    if (!ready) return
    setLines(planId ? buildPlanCartLines(planId) : [])
  }, [ready, planId, setLines])

  const selectedPlan = getMarketingPackage(planId)

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="px-4 pb-28 pt-10 sm:px-6 lg:px-8 lg:pb-20">
        <div className="mx-auto max-w-7xl">
          <Link
            href="/marketing#build-your-plan"
            className="mb-8 inline-flex items-center gap-2 text-[#F00084] transition-colors hover:text-[#C4006C]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to plans
          </Link>

          <div className="mb-8 max-w-3xl">
            <h1 className="mb-2 text-4xl font-bold text-gray-900">Checkout</h1>
            <p className="text-lg text-[#6B7280]">
              Confirm the plan you want. You can switch packages here before paying. Monthly, cancel anytime.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {MARKETING_PACKAGES.map((plan) => {
              const selected = plan.id === planId
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setPlanId(plan.id)}
                  aria-pressed={selected}
                  className={[
                    'rounded-2xl border bg-white p-5 text-left shadow-sm',
                    selected ? 'border-[#F00084] ring-2 ring-[#F00084]/20' : 'border-gray-200',
                  ].join(' ')}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-lg font-bold text-gray-900">{plan.name}</span>
                    {plan.featured ? (
                      <span className="rounded-full bg-[#F00084] px-2 py-0.5 text-xs font-semibold text-white">
                        Popular
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-2 block text-2xl font-bold text-gray-900">
                    {formatMoney(plan.price)}
                    <span className="text-sm font-medium text-[#6B7280]">/mo</span>
                  </span>
                  <span className="mt-1 block text-sm text-[#6B7280]">{plan.summary}</span>
                </button>
              )
            })}
          </div>

          {selectedPlan ? (
            <div className="mt-8 grid items-start gap-8 lg:grid-cols-3">
              <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-2">
                <h2 className="text-xl font-bold text-gray-900">{selectedPlan.name} includes</h2>
                <p className="mt-1 text-sm text-[#6B7280]">{selectedPlan.audience}</p>
                <ul className="mt-5 space-y-2">
                  {selectedPlan.includes.map((item) => (
                    <li key={item} className="flex gap-2 text-sm text-[#374151]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F00084]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                {selectedPlan.note ? <p className="mt-4 text-xs text-[#6B7280]">{selectedPlan.note}</p> : null}
              </section>

              <aside className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
                <h2 className="text-xl font-bold text-gray-900">Summary</h2>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-gray-900">{selectedPlan.name} plan</p>
                    <p className="text-sm text-[#6B7280]">{selectedPlan.summary}</p>
                  </div>
                  <p className="font-semibold text-gray-900">{formatMoney(selectedPlan.price)}</p>
                </div>
                <div className="mt-5 flex items-end justify-between border-t border-gray-200 pt-4">
                  <p className="text-sm text-[#6B7280]">Due today</p>
                  <p className="text-3xl font-bold text-[#F00084]">{formatMoney(selectedPlan.price)}</p>
                </div>
                <p className="mt-1 text-xs text-[#6B7280]">USD · first month</p>
                <button
                  type="button"
                  onClick={() => router.push('/marketing/checkout/review-payment')}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F00084] px-4 py-3 text-sm font-semibold text-white hover:bg-[#C4006C]"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              </aside>
            </div>
          ) : (
            <p className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Choose a plan to continue.
            </p>
          )}
        </div>
      </div>

      {selectedPlan ? (
        <button
          type="button"
          onClick={() => router.push('/marketing/checkout/review-payment')}
          className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-between gap-4 bg-[#F00084] px-4 py-3 text-white shadow-[0_-6px_20px_rgba(15,23,42,0.18)] lg:hidden"
        >
          <span className="text-lg font-bold">{formatMoney(selectedPlan.price)}/mo</span>
          <span className="inline-flex items-center gap-2 font-semibold">
            Continue
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>
      ) : null}
    </main>
  )
}
