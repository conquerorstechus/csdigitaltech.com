/**
 * Meta Pixel ("Conquerors Web Dataset"). Loaded only after the visitor allows
 * marketing cookies, and switched off again if they withdraw it.
 * Events: PageView on each route, Lead when a contact form is sent.
 */
export const META_PIXEL_ID = '1643303523466420'

const SCRIPT_ID = 'csdt-meta-pixel'

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void
  queue: unknown[]
  push: Fbq
  loaded: boolean
  version: string
}

declare global {
  interface Window {
    fbq?: Fbq
    _fbq?: Fbq
  }
}

let pixelInitialized = false
let marketingGranted = false

function installFbq() {
  if (window.fbq) return
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args)
    else fbq.queue.push(args)
  } as Fbq
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []
  window.fbq = fbq
  window._fbq = fbq
}

function injectScript() {
  if (document.getElementById(SCRIPT_ID)) return
  const script = document.createElement('script')
  script.id = SCRIPT_ID
  script.async = true
  script.src = 'https://connect.facebook.net/en_US/fbevents.js'
  script.dataset.consentCategory = 'marketing'
  document.head.appendChild(script)
}

export function syncMetaPixel(marketing: boolean) {
  if (typeof window === 'undefined') return
  marketingGranted = marketing

  if (!marketing) {
    // Stops the Pixel from sending anything if consent is withdrawn.
    window.fbq?.('consent', 'revoke')
    return
  }

  installFbq()
  window.fbq?.('consent', 'grant')
  if (!pixelInitialized) {
    window.fbq?.('init', META_PIXEL_ID)
    injectScript()
    pixelInitialized = true
  }
}

export function trackMetaPageView() {
  if (!marketingGranted) return
  window.fbq?.('track', 'PageView')
}

export function trackMetaLead(source: string) {
  if (typeof window === 'undefined' || !marketingGranted) return
  window.fbq?.('track', 'Lead', { content_name: source })
}
