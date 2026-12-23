import planData from '@/data/marketing/plan.json'

export type PlanCrm = {
  name: string
  detail: string
  description: string
  price: number
}

export type MarketingPackage = {
  id: string
  name: string
  price: number
  summary: string
  audience: string
  featured: boolean
  includes: string[]
  note?: string
}

export const PLAN_CRM: PlanCrm = planData.crm
export const MARKETING_PACKAGES: MarketingPackage[] = planData.packages

export function getMarketingPackage(planId: string | null | undefined): MarketingPackage | null {
  if (!planId) return null
  return MARKETING_PACKAGES.find((plan) => plan.id === planId) ?? null
}

export function formatMoney(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`
}
