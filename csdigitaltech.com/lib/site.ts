/**
 * Canonical public origin of the site (no trailing slash).
 * The apex host redirects to www, so canonicals, sitemaps, and previews
 * must use www or search engines treat the canonical as a redirect.
 * NEXT_PUBLIC_SITE_URL wins when set, except for the retired conquerorstech.com
 * host and the apex host, which both resolve to www.
 */
const CANONICAL_SITE_URL = 'https://www.csdigitaltech.com'

function resolveSiteUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '')
  if (!configured || /conquerorstech\.com/i.test(configured)) return CANONICAL_SITE_URL

  try {
    const url = new URL(configured)
    if (url.hostname === 'csdigitaltech.com') return CANONICAL_SITE_URL
  } catch {
    return CANONICAL_SITE_URL
  }

  return configured
}

export const SITE_URL = resolveSiteUrl()
export const SITE_NAME = 'Cornerstone Digital Technologies'
