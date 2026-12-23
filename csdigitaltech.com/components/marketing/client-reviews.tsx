import { Check } from 'lucide-react'
import Link from 'next/link'

const proofPoints = [
  {
    title: 'See the work first',
    detail: 'Sample flyers and posts are published in Our Work on this page, so you can judge the design before you pay.',
  },
  {
    title: 'Know the monthly scope',
    detail: 'Starter, Growth, and Scale list the flyers, emails, blogs, and SEO included each month. The price is the plan price.',
  },
  {
    title: 'Approve before it goes out',
    detail: 'You review the content, ask for changes, and we publish after you approve. CRM is included with every plan.',
  },
]

export function ClientReviewsSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-[#001028] via-[#0064F0] to-[#001028]">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">Proof you can check yourself</h2>
          <p className="text-lg text-gray-200 max-w-2xl mx-auto">
            This page shows the work, the plans, and the process so you can decide from what is published here.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {proofPoints.map((item) => (
            <div
              key={item.title}
              className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8"
            >
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#F00084]">
                <Check className="h-6 w-6 text-white" aria-hidden />
              </div>
              <h3 className="mb-3 text-xl font-bold text-white">{item.title}</h3>
              <p className="text-sm leading-relaxed text-gray-200 sm:text-base">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/marketing#examples"
            className="rounded-lg bg-white px-6 py-3 font-semibold text-gray-900 hover:bg-gray-50"
          >
            View sample work
          </Link>
          <Link
            href="/marketing#build-your-plan"
            className="rounded-lg border border-white/40 px-6 py-3 font-semibold text-white hover:bg-white/10"
          >
            Compare the plans
          </Link>
        </div>
      </div>
    </section>
  )
}
