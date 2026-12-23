'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { PENDING_SQUARE_ORDER_KEY } from '@/components/marketing/checkout/checkout-cart-storage'

export function SuccessRecovery() {
  const router = useRouter()

  useEffect(() => {
    try {
      const orderId = localStorage.getItem(PENDING_SQUARE_ORDER_KEY)
      if (orderId) {
        router.replace(`/marketing/checkout/success?order_id=${encodeURIComponent(orderId)}`)
        return
      }
    } catch {
      /* ignore */
    }
    router.replace('/marketing/checkout')
  }, [router])

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-sm text-[#6B7280]">Confirming your payment…</p>
    </div>
  )
}
