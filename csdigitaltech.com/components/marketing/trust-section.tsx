const brands = ["Butterfly Pharmacy", "Rik Promo", "Utsav Catering", "Tampa Realty Pros", "Pawsitively pilates", "Waters Pediatric Center"]

const facts = [
  { value: "3", label: "Monthly plans with prices listed on this page" },
  { value: "$99", label: "Starter plan, billed monthly" },
  { value: "Anytime", label: "Cancel with no long-term contract" },
]

export function TrustSection() {
  return (
    <section className="overflow-x-hidden py-16 px-4 sm:px-6 lg:px-8 bg-[#F9FAFB] border-y border-gray-200">
      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="flex min-w-0 flex-col gap-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                What you can check before you buy
              </h2>
              <p className="text-[#6B7280]">
                The plan prices, sample work, and monthly scope are published here so you can review them before you start.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.label} className="rounded-2xl border border-gray-200 bg-white p-4">
                  <p className="text-3xl font-bold text-gray-900">{fact.value}</p>
                  <p className="mt-2 text-sm text-[#6B7280]">{fact.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="min-w-0">
            <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-[#6B7280]">
              Clients we have worked with
            </p>
            <div className="brand-scroll-wrapper max-w-full overflow-hidden">
              <div className="brand-scroll flex gap-8 md:gap-12 w-max">
                {[...brands, ...brands].map((brand, index) => (
                  <div
                    key={`${brand}-${index}`}
                    className="text-xl md:text-2xl font-bold text-[#6B7280]/60 hover:text-[#F00084] transition-colors whitespace-nowrap py-2"
                  >
                    {brand}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
