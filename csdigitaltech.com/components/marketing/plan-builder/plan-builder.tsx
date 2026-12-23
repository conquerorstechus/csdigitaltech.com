'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check } from 'lucide-react'
import { Button } from '@/components/marketing/ui/button'
import { CHECKOUT_CART_STORAGE_KEY } from '@/components/marketing/checkout/checkout-cart-storage'
import { buildPlanCartLines } from '@/components/marketing/plan-builder/plan-cart'
import {
  MARKETING_PACKAGES,
  PLAN_CRM,
  formatMoney,
  getMarketingPackage,
} from '@/components/marketing/plan-builder/plan-config'
import { downloadProposal } from '@/components/marketing/plan-builder/proposal-html'

export function PlanBuilder() {
  const router = useRouter()
  const [planId, setPlanId] = useState<string | null>(null)
  const [businessName, setBusinessName] = useState('')
  const [contactName, setContactName] = useState('')
  const selectedPlan = getMarketingPackage(planId)

  function continueToCheckout() {
    if (!selectedPlan) return
    try {
      localStorage.setItem(CHECKOUT_CART_STORAGE_KEY, JSON.stringify(buildPlanCartLines(selectedPlan.id)))
    } catch {
      /* checkout still opens; the cart hook will start empty if storage is blocked */
    }
    router.push('/marketing/checkout')
  }

  function exportProposal() {
    if (!selectedPlan || businessName.trim() === '') return
    downloadProposal({
      businessName,
      contactName,
      lines: [
        {
          name: `${selectedPlan.name} plan`,
          detail: selectedPlan.summary,
          description: selectedPlan.audience,
          price: selectedPlan.price,
          activities: selectedPlan.includes,
          note: selectedPlan.note,
        },
        {
          name: PLAN_CRM.name,
          detail: PLAN_CRM.detail,
          description: PLAN_CRM.description,
          price: PLAN_CRM.price,
        },
      ],
      total: selectedPlan.price,
      preparedOn: new Date(),
    })
  }

  return (
    <section id="build-your-plan" className="scroll-mt-24 bg-[#F9FAFB] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#F00084]">Monthly plans</p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">Pick a plan and start this month</h2>
          <p className="mt-3 text-lg text-[#6B7280]">
            Three packages. Each one includes flyers, email, blogs, SEO, and CRM. No custom quote required.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {MARKETING_PACKAGES.map((plan) => {
            const selected = plan.id === planId
            return (
              <article
                key={plan.id}
                className={[
                  'flex h-full flex-col rounded-2xl border bg-white p-6 shadow-sm',
                  selected ? 'border-[#F00084] ring-2 ring-[#F00084]/20' : 'border-gray-200',
                  plan.featured ? 'lg:-mt-2 lg:mb-[-0.5rem]' : '',
                ].join(' ')}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{plan.name}</h3>
                    <p className="mt-1 text-sm text-[#6B7280]">{plan.summary}</p>
                  </div>
                  {plan.featured ? (
                    <span className="rounded-full bg-[#F00084] px-3 py-1 text-xs font-semibold text-white">
                      Most popular
                    </span>
                  ) : null}
                </div>
                <p className="mt-5 text-4xl font-bold text-gray-900">
                  {formatMoney(plan.price)}
                  <span className="text-base font-medium text-[#6B7280]">/mo</span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#6B7280]">{plan.audience}</p>
                <ul className="mt-5 flex-1 space-y-2">
                  {plan.includes.map((item) => (
                    <li key={item} className="flex gap-2 text-sm text-[#374151]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F00084]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                {plan.note ? <p className="mt-4 text-xs text-[#6B7280]">{plan.note}</p> : null}
                <Button
                  type="button"
                  size="lg"
                  className={[
                    'mt-6 h-12 w-full text-base font-semibold',
                    selected
                      ? 'bg-[#001028] text-white hover:bg-[#0064F0]'
                      : 'bg-[#F00084] text-white hover:bg-[#C4006C]',
                  ].join(' ')}
                  onClick={() => setPlanId(plan.id)}
                >
                  {selected ? 'Selected' : `Choose ${plan.name}`}
                </Button>
              </article>
            )
          })}
        </div>

        <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <h3 className="text-xl font-bold text-gray-900">
                {selectedPlan ? `${selectedPlan.name} · ${formatMoney(selectedPlan.price)}/mo` : 'Select a plan to continue'}
              </h3>
              <p className="mt-1 text-sm text-[#6B7280]">Monthly. Cancel anytime. CRM is included with every plan.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="block text-sm font-medium text-gray-900">
                  Business name
                  <input
                    value={businessName}
                    onChange={(event) => setBusinessName(event.target.value)}
                    placeholder="Who this proposal is for"
                    className="mt-1 h-10 w-full rounded-lg border border-gray-200 px-3 text-sm font-normal"
                  />
                </label>
                <label className="block text-sm font-medium text-gray-900">
                  Contact name
                  <input
                    value={contactName}
                    onChange={(event) => setContactName(event.target.value)}
                    placeholder="Optional"
                    className="mt-1 h-10 w-full rounded-lg border border-gray-200 px-3 text-sm font-normal"
                  />
                </label>
              </div>
            </div>
            <div className="flex w-full flex-col gap-2 lg:w-64">
              <Button
                type="button"
                size="lg"
                variant="outline"
                className="h-11 w-full text-sm font-semibold"
                disabled={!selectedPlan || businessName.trim() === ''}
                onClick={exportProposal}
              >
                Download HTML proposal
              </Button>
              <Button
                type="button"
                size="lg"
                className="h-12 w-full bg-[#F00084] text-base font-semibold text-white hover:bg-[#C4006C]"
                disabled={!selectedPlan}
                onClick={continueToCheckout}
              >
                Continue to checkout
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
