import type { ReactNode } from 'react'
import { getComprehensiveMetadata } from '@/lib/seo-metadata'

export const metadata = getComprehensiveMetadata(
  'Content Management Systems',
  'Content management systems from Cornerstone Digital Technologies for publishing, editing, and managing business websites.',
  '/cms',
  '/bg-pheader.jpg',
  ['content management system', 'CMS development', 'website CMS'],
)

export default function CmsLayout({ children }: { children: ReactNode }) {
  return children
}
