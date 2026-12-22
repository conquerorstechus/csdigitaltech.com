import { AboutHero } from '@/components/marketing/about/about-hero'
import { AboutMission } from '@/components/marketing/about/about-mission'
import { AboutTeam } from '@/components/marketing/about/about-team'
import { AboutValues } from '@/components/marketing/about/about-values'
import { AboutCta } from '@/components/marketing/about/about-cta'
import { marketingMeta } from '@/lib/marketing-metadata'

export const metadata = marketingMeta('/marketing/about', {
  title: 'About Our Social Media Team | Cornerstone Digital',
  description:
    'Learn about our mission, team, and values, and how we make social media management affordable for growing businesses.',
})

export default function AboutPage() {
  return (
    <>
      <main>
        <AboutHero />
        <AboutMission />
        <AboutTeam />
        <AboutValues />
        <AboutCta />
      </main>
    </>
  )
}
