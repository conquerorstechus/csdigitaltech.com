import { SITE_NAME } from '@/lib/site'

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const

/** Keep preview-image query strings inside the ASCII URL character set. */
export function toAsciiUrlText(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Strip the shared brand suffix so the card headline stays short. */
function cleanTitle(title: string) {
  return toAsciiUrlText(title.replace(new RegExp(`\\s*\\|\\s*${SITE_NAME}\\s*$`, 'i'), '').trim())
}

/**
 * Builds a link-preview image descriptor for Open Graph / Twitter metadata.
 * The image is rendered on demand by app/og/route.tsx (1200x630, branded).
 */
export function ogImage(title: string, description?: string) {
  const params = new URLSearchParams({ title: cleanTitle(title) })
  if (description) params.set('desc', toAsciiUrlText(description))
  return {
    url: `/og?${params.toString()}`,
    ...OG_IMAGE_SIZE,
    alt: cleanTitle(title),
    type: 'image/png',
  }
}
