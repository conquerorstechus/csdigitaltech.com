'use client'

import { useEffect } from 'react'
import {
  CHECKOUT_CART_STORAGE_KEY,
  CHECKOUT_REVIEW_FORM_STORAGE_KEY,
  ORDER_DATA_STORAGE_KEY,
  PENDING_SQUARE_ORDER_KEY,
} from '@/components/marketing/checkout/checkout-cart-storage'

export function ClearCheckoutStorage() {
  useEffect(() => {
    try {
      localStorage.removeItem(CHECKOUT_CART_STORAGE_KEY)
      localStorage.removeItem(CHECKOUT_REVIEW_FORM_STORAGE_KEY)
      localStorage.removeItem(ORDER_DATA_STORAGE_KEY)
      localStorage.removeItem(PENDING_SQUARE_ORDER_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  return null
}
