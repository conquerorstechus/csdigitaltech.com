'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/marketing/ui/button'
import { Input } from '@/components/marketing/ui/input'
import { ArrowLeft, Check, CreditCard, User } from 'lucide-react'
import { usePersistedCheckoutCart } from '@/hooks/marketing/use-persisted-checkout-cart'
import {
  CHECKOUT_REVIEW_FORM_STORAGE_KEY,
  PENDING_SQUARE_ORDER_KEY,
} from '@/components/marketing/checkout/checkout-cart-storage'
import { readPlanId } from '@/components/marketing/plan-builder/plan-cart'
import { getMarketingPackage } from '@/components/marketing/plan-builder/plan-config'

type ReviewFormState = {
  fullName: string
  email: string
  phoneNumber: string
  message: string
}

const defaultForm: ReviewFormState = {
  fullName: '',
  email: '',
  phoneNumber: '',
  message: '',
}

export default function ReviewPaymentPage() {
  const { lines, hydrated: cartHydrated } = usePersistedCheckoutCart()
  const selectedPlan = getMarketingPackage(readPlanId(lines))
  const [formData, setFormData] = useState<ReviewFormState>(defaultForm)
  const [formHydrated, setFormHydrated] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const raw = localStorage.getItem(CHECKOUT_REVIEW_FORM_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ReviewFormState>
        setFormData((prev) => ({
          ...prev,
          ...parsed,
          fullName: typeof parsed.fullName === 'string' ? parsed.fullName : prev.fullName,
          email: typeof parsed.email === 'string' ? parsed.email : prev.email,
          phoneNumber: typeof parsed.phoneNumber === 'string' ? parsed.phoneNumber : prev.phoneNumber,
          message: typeof parsed.message === 'string' ? parsed.message : prev.message,
        }))
      }
    } catch {
      /* ignore */
    }
    setFormHydrated(true)
  }, [])

  useEffect(() => {
    if (!formHydrated || typeof window === 'undefined') return
    try {
      localStorage.setItem(CHECKOUT_REVIEW_FORM_STORAGE_KEY, JSON.stringify(formData))
    } catch {
      /* ignore */
    }
  }, [formData, formHydrated])

  const subtotal = selectedPlan?.price ?? 0

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.fullName.trim() || !formData.email.trim() || !formData.phoneNumber.trim()) return
    if (lines.length === 0) return

    setIsSubmitting(true)
    setError('')

    const planId = readPlanId(lines)
    if (!planId) {
      setError('Please choose a plan before paying.')
      setIsSubmitting(false)
      return
    }

    try {
      const response = await fetch('/api/marketing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phoneNumber: formData.phoneNumber.trim(),
          message: formData.message.trim() || undefined,
          planId,
        }),
      })
      const payload = (await response.json().catch(() => ({}))) as {
        url?: string
        orderId?: string
        error?: string
      }
      if (!response.ok || !payload.url) {
        throw new Error(payload.error || 'We could not start Square checkout.')
      }
      if (payload.orderId) {
        try {
          localStorage.setItem(PENDING_SQUARE_ORDER_KEY, payload.orderId)
        } catch {
          /* ignore */
        }
      }
      window.location.assign(payload.url)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We could not start Square checkout.')
      setIsSubmitting(false)
    }
  }

  const formReady = cartHydrated && formHydrated
  const canSubmit =
    formReady &&
    Boolean(selectedPlan) &&
    formData.fullName.trim() &&
    formData.email.trim() &&
    formData.phoneNumber.trim() &&
    !isSubmitting

  return (
    <main className="min-h-screen bg-slate-50 transition-colors duration-200">
      <div className="pt-10 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Link
            href="/marketing/checkout"
            className="inline-flex items-center gap-2 text-[#F00084] hover:text-[#C4006C] mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to checkout
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8 items-stretch">
            <section className="order-1 h-full">
              <form
                id="checkout-review-form"
                onSubmit={handleSubmit}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7 h-full flex flex-col transition-shadow duration-200 hover:shadow-md"
              >
                <div className="flex items-center gap-3 mb-6">
                  <User className="w-5 h-5 text-[#F00084]" aria-hidden />
                  <h2 className="text-lg font-bold text-gray-900">Your Details</h2>
                </div>

                <div className="space-y-5 flex-1">
                  <div>
                    <label htmlFor="fullName" className="block text-sm font-medium text-gray-900 mb-2">
                      Full Name
                    </label>
                    <Input
                      id="fullName"
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                      required
                      className="w-full"
                      autoComplete="name"
                    />
                  </div>
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-900 mb-2">
                      Email
                    </label>
                    <Input
                      id="email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="john@example.com"
                      required
                      autoComplete="email"
                    />
                  </div>
                  <div>
                    <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-900 mb-2">
                      Phone Number
                    </label>
                    <Input
                      id="phoneNumber"
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                      placeholder="+1 (555) 123-4567"
                      required
                      autoComplete="tel"
                    />
                  </div>
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-900 mb-2">
                      Message <span className="text-[#6B7280] font-normal">(optional)</span>
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      placeholder="Tell us what you’re looking for, any goals, and your timeline."
                      rows={5}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#F00084]"
                    />
                  </div>
                </div>
              </form>
            </section>

            <section className="order-2 h-full">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7 h-full flex flex-col transition-shadow duration-200 hover:shadow-md">
                <h2 className="text-lg font-bold text-gray-900 mb-6">Selected plan</h2>
                <div className="flex-1 min-h-[12rem] space-y-3">
                  {!selectedPlan ? (
                    <p className="text-sm text-[#6B7280] text-center py-10">No plan selected</p>
                  ) : (
                    <div className="rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
                      <p className="text-sm font-semibold text-gray-900">{selectedPlan.name} plan</p>
                      <p className="text-xs text-[#6B7280] mt-1">{selectedPlan.summary}</p>
                      <p className="text-sm font-semibold text-[#F00084] mt-2 tabular-nums">
                        ${selectedPlan.price.toFixed(2)}
                      </p>
                      <ul className="mt-4 space-y-2">
                        {selectedPlan.includes.map((item) => (
                          <li key={item} className="flex gap-2 text-sm text-gray-900">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F00084]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <section className="order-3 md:col-span-2 xl:col-span-1 md:order-3 h-full">
              <div className="xl:sticky xl:top-24 flex flex-col gap-4 h-full">
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-7 flex flex-col transition-shadow duration-200 hover:shadow-md">
                  <h2 className="text-lg font-bold text-gray-900 mb-6">Summary</h2>

                  <div className="mb-4 max-h-48 overflow-y-auto space-y-2 pr-1">
                    {!selectedPlan ? (
                      <p className="text-sm text-[#6B7280]">No plan in summary</p>
                    ) : (
                      <div className="flex justify-between gap-2 text-sm">
                        <span className="text-[#6B7280] truncate" title={`${selectedPlan.name} plan`}>
                          {selectedPlan.name} plan
                        </span>
                        <span className="font-medium text-gray-900 tabular-nums shrink-0">
                          ${selectedPlan.price.toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-200 pt-4 space-y-3">
                    <div className="flex justify-between text-sm text-gray-900">
                      <span>Subtotal</span>
                      <span className="font-semibold tabular-nums">${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-baseline gap-4 pt-2 border-t border-slate-100">
                      <span className="text-base font-bold text-gray-900">Due today</span>
                      <span className="text-2xl font-bold text-[#F00084] tabular-nums">${subtotal.toFixed(2)}</span>
                    </div>
                    <p className="text-xs text-[#6B7280]">USD · first month</p>
                  </div>

                  <Button
                    type="submit"
                    form="checkout-review-form"
                    disabled={!canSubmit}
                    className="mt-6 w-full bg-[#F00084] text-white hover:bg-[#C4006C] py-3.5 rounded-lg font-semibold text-base transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <CreditCard className="w-4 h-4" />
                    {isSubmitting ? 'Redirecting to Square...' : 'Pay with Square →'}
                  </Button>

                  {error ? (
                    <p className="mt-3 text-center text-sm text-red-600" role="alert">
                      {error}
                    </p>
                  ) : null}

                  {!selectedPlan && formReady && (
                    <p className="mt-3 text-center text-xs text-amber-700">
                      Choose a plan on the previous step to continue.
                    </p>
                  )}

                  <p className="mt-4 text-xs text-[#6B7280] leading-relaxed">
                    You’ll pay the first month on Square’s secure checkout. Card details stay with Square.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
