import type { ReactNode } from 'react'
import { getComprehensiveMetadata } from '@/lib/seo-metadata'

export const metadata = getComprehensiveMetadata(
  'Privacy Policy',
  'How Cornerstone Digital Technologies collects, uses, and protects personal information.',
  '/privacy-policy',
  '/bg-pheader.jpg',
  ['privacy policy', 'Cornerstone Digital Technologies'],
)

export default function PrivacyPolicyLayout({ children }: { children: ReactNode }) {
  return children
}
