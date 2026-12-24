import { SITE_NAME, SITE_URL } from '@/lib/site'
import planData from '@/data/marketing/plan.json'
import { MARKETING_FAQ_ITEMS } from '@/components/marketing/faq-items'

const ORGANIZATION_ID = `${SITE_URL}/#organization`
const WEBSITE_ID = `${SITE_URL}/#website`

const SAME_AS = [
  'https://www.linkedin.com/company/csdigitaltech/',
  'https://x.com/ConquerorsTech',
  'https://www.facebook.com/people/Cornerstone-Digital-Technologies/61583952656144/',
  'https://www.instagram.com/cornerstonedigitaltech/',
]

export function organizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    url: SITE_URL,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/cornerstone-logo.png`,
    },
    email: 'info@csdigitaltech.com',
    telephone: '+1-813-563-0060',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '19046 Bruce B. Downs Blvd. #1376',
      addressLocality: 'Tampa',
      addressRegion: 'FL',
      postalCode: '33647',
      addressCountry: 'US',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+1-813-563-0060',
      contactType: 'customer service',
      email: 'info@csdigitaltech.com',
      areaServed: 'US',
      availableLanguage: 'English',
    },
    sameAs: SAME_AS,
  }
}

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { '@id': ORGANIZATION_ID },
    inLanguage: 'en-US',
  }
}

export function siteJsonLd() {
  return [organizationJsonLd(), websiteJsonLd()]
}

export function marketingPageJsonLd() {
  const pageUrl = `${SITE_URL}/marketing`

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${pageUrl}#webpage`,
      url: pageUrl,
      name: 'Digital Marketing Services from $99/mo',
      description:
        'Social media management, content creation, SEO and paid ads for growing brands. Transparent pricing starting at $99/month.',
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': ORGANIZATION_ID },
      inLanguage: 'en-US',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${pageUrl}#service`,
      name: 'Digital marketing plans',
      serviceType: 'Digital marketing',
      provider: { '@id': ORGANIZATION_ID },
      areaServed: {
        '@type': 'Country',
        name: 'USA',
      },
      url: pageUrl,
      offers: planData.packages.map((plan) => ({
        '@type': 'Offer',
        name: `${plan.name} plan`,
        price: plan.price,
        priceCurrency: 'USD',
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: plan.price,
          priceCurrency: 'USD',
          unitText: 'MONTH',
        },
        description: `${plan.summary}. ${plan.includes.join(', ')}.`,
        url: `${pageUrl}#build-your-plan`,
        availability: 'https://schema.org/InStock',
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      mainEntity: MARKETING_FAQ_ITEMS.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    },
  ]
}

export function websiteAuditJsonLd(priceLabel: string, turnaround: string) {
  const pageUrl = `${SITE_URL}/website-audit`

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${priceLabel} Website Audit`,
    description: `Website audit covering SEO, speed, mobile, security, and conversion issues, with fixes emailed within ${turnaround}.`,
    provider: { '@id': ORGANIZATION_ID },
    url: pageUrl,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'USD',
      price: priceLabel.replace(/[^0-9.]/g, '') || undefined,
      url: pageUrl,
      availability: 'https://schema.org/InStock',
    },
  }
}
