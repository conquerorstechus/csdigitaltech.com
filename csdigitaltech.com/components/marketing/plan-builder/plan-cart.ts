import type { SelectedService } from '@/components/marketing/checkout/service-card'
import { getMarketingPackage, MARKETING_PACKAGES } from './plan-config'

export function planCatalogId(planId: string): string {
  return `package-${planId}`
}

export function buildPlanCartLines(planId: string): SelectedService[] {
  const plan = getMarketingPackage(planId)
  if (!plan) return []
  const catalogId = planCatalogId(plan.id)
  return [
    {
      id: catalogId,
      catalogId,
      name: `${plan.name} plan`,
      quantity: plan.summary,
      basePrice: plan.price,
      lineQty: 1,
      totalPrice: plan.price,
    },
  ]
}

export function readPlanId(lines: SelectedService[]): string | null {
  for (const plan of MARKETING_PACKAGES) {
    const catalogId = planCatalogId(plan.id)
    const match = lines.find(
      (item) => (item.catalogId ?? item.id) === catalogId || item.name === `${plan.name} plan` || item.name === plan.name,
    )
    if (match) return plan.id
  }
  return null
}
