import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const SECURITY_HEADERS: Record<string, string> = {
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://widgets.leadconnectorhq.com https://*.leadconnectorhq.com https://*.msgsndr.com https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net",
    "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com",
    "font-src 'self' data: https://cdnjs.cloudflare.com",
    "img-src 'self' data: blob: https:",
    "connect-src 'self' https: wss:",
    "frame-src https:",
    "media-src 'self' blob: https:",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self' https://*.leadconnectorhq.com https://*.msgsndr.com",
  ].join('; '),
}

function withSecurityHeaders(response: NextResponse) {
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    response.headers.set(key, value)
  }
  return response
}

const PERMANENT_REDIRECTS: Record<string, string> = {
  '/services/digital-cloud-solutions-in-florida': '/services/digital-cloud-solutions',
  '/services/it-consulting-in-florida': '/services/it-consulting',
  '/services/testing-services-in-florida': '/services/testing-services',
  '/services/cloud-services-in-florida': '/services/cloud-services',
  '/services/ai-powered-enterprise-software-in-florida': '/services/ai-powered-enterprise-software',
  '/services/ai-ml-services-in-florida': '/services/ai-ml-services',
  '/services/custom-llms-in-florida': '/services/custom-llms',
  '/services/ai-learning-in-florida': '/services/ai-learning',
  '/services/data-analytics-bi-in-florida': '/services/data-analytics-bi',
  '/services/software-development-in-florida': '/services/software-development',
  '/marketing/pricing': '/marketing',
  '/marketing/services': '/marketing',
  '/marketing/seo': '/marketing',
  '/marketing/meta-ads': '/marketing',
  '/marketing/google-ads': '/marketing',
  '/marketing/instagram-growth': '/marketing',
  '/marketing/email-design': '/marketing',
  '/marketing/videos': '/marketing',
  '/marketing/static-ads': '/marketing',
  '/marketing/video-ads': '/marketing',
  '/portfolio/vehicle-booking': '/portfolio',
  '/portfolio/crm-saas': '/portfolio',
  '/portfolio/online-exam': '/portfolio',
  '/portfolio/graduates-portal': '/portfolio',
  '/portfolio/learn-eazy': '/portfolio',
  '/portfolio/stone-trading': '/portfolio',
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Page URLs are lowercase. File requests keep their real names, including
  // extensions such as .JPG, so image assets are left unchanged.
  const isFile = /\.[a-zA-Z0-9]+$/.test(pathname)
  const normalized = !isFile && /[A-Z]/.test(pathname) ? pathname.toLowerCase() : pathname
  const alias = PERMANENT_REDIRECTS[normalized]
    ?? (normalized.startsWith('/marketing/services/') ? '/marketing' : undefined)

  if (alias || normalized !== pathname) {
    const url = request.nextUrl.clone()
    url.pathname = alias ?? normalized
    return withSecurityHeaders(NextResponse.redirect(url, 308))
  }

  if (pathname === '/marketing/schedule-demo') {
    return withSecurityHeaders(NextResponse.redirect('https://calendar.app.google/5WqZQDXD559r7Am1A', 307))
  }

  return withSecurityHeaders(NextResponse.next())
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
