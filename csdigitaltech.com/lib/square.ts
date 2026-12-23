import { createHmac, timingSafeEqual } from 'crypto'

const SQUARE_VERSION = '2026-12-16'

export const MARKETING_PLAN_PRODUCT = 'marketing-plan'

type SquareErrorBody = {
  errors?: Array<{ detail?: string; code?: string }>
}

export function isSquareConfigured(): boolean {
  return Boolean(process.env.SQUARE_ACCESS_TOKEN && process.env.SQUARE_LOCATION_ID)
}

export function getSquareLocationId(): string {
  const locationId = process.env.SQUARE_LOCATION_ID?.trim()
  if (!locationId) throw new Error('SQUARE_LOCATION_ID is not set')
  return locationId
}

export function getSquareEnvironment(): 'sandbox' | 'production' {
  return process.env.SQUARE_ENVIRONMENT === 'production' ? 'production' : 'sandbox'
}

function squareBaseUrl(): string {
  return getSquareEnvironment() === 'production'
    ? 'https://connect.squareup.com'
    : 'https://connect.squareupsandbox.com'
}

function getSquareAccessToken(): string {
  const token = process.env.SQUARE_ACCESS_TOKEN?.trim()
  if (!token) throw new Error('SQUARE_ACCESS_TOKEN is not set')
  return token
}

export async function squareRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${squareBaseUrl()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${getSquareAccessToken()}`,
      'Content-Type': 'application/json',
      'Square-Version': SQUARE_VERSION,
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  })

  const body = (await response.json().catch(() => ({}))) as T & SquareErrorBody
  if (!response.ok) {
    const detail = body.errors?.map((error) => error.detail || error.code).filter(Boolean).join('; ')
    throw new Error(detail || `Square request failed with ${response.status}`)
  }
  return body
}

export function getRequestOrigin(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL
  if (process.env.VERCEL && configured) return configured.replace(/\/$/, '')

  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '')
    .split(',')[0]
    .trim()
  if (host) {
    const proto =
      request.headers.get('x-forwarded-proto') ||
      (/^(localhost|127\.0\.0\.1)/i.test(host) ? 'http' : 'https')
    return `${proto}://${host}`
  }
  return (configured || new URL(request.url).origin).replace(/\/$/, '')
}

export function verifySquareWebhookSignature(
  payload: string,
  signatureHeader: string | null,
  notificationUrl: string,
): boolean {
  const signatureKey = process.env.SQUARE_WEBHOOK_SIGNATURE_KEY?.trim()
  if (!signatureKey || !signatureHeader) return false

  const expected = createHmac('sha256', signatureKey)
    .update(notificationUrl + payload)
    .digest('base64')
  const expectedBuffer = Buffer.from(expected)
  const receivedBuffer = Buffer.from(signatureHeader)
  if (expectedBuffer.length !== receivedBuffer.length) return false
  return timingSafeEqual(expectedBuffer, receivedBuffer)
}
