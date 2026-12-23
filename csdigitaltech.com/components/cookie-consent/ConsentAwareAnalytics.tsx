'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { syncGoogleAnalytics } from '@/lib/google-analytics'
import { syncMetaPixel, trackMetaPageView } from '@/lib/meta-pixel'
import { useCookieConsent } from './CookieConsentProvider'

export default function ConsentAwareAnalytics() {
  const { ready, consent } = useCookieConsent()
  const pathname = usePathname()
  const marketing = consent?.marketing ?? false

  useEffect(() => {
    if (!ready) return

    syncGoogleAnalytics({
      analytics: consent?.analytics ?? false,
      marketing,
    })
    syncMetaPixel(marketing)
  }, [consent, ready, marketing])

  // One Meta PageView per page, including client-side route changes.
  useEffect(() => {
    if (!ready || !marketing) return
    trackMetaPageView()
  }, [pathname, ready, marketing])

  return null
}
