export function AboutMission() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#F9FAFB]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left - Image */}
          <div className="relative">
            <div className="rounded-2xl overflow-hidden aspect-square">
              <img
                src="/marketing/about-mission-creating.webp"
                alt="What we're creating at Cornerstone Digital Technologies"
                className="w-full h-full object-cover"
                width="1376"
                height="768"
                title="What we're creating at Cornerstone Digital Technologies"
              />
            </div>
          </div>

          {/* Right - Content */}
          <div className="space-y-6">
            <h2 className="text-4xl font-bold text-gray-900">What we're creating</h2>
            <p className="text-lg text-[#6B7280] leading-relaxed">
              Cornerstone Digital Technologies is an innovative content curation and distribution solution designed to empower small businesses with consistent and impactful content for their audiences.
            </p>
            <p className="text-lg text-[#6B7280] leading-relaxed">
              Our goal is to streamline the process and save you time and resources. We understand the challenges of building a strong social media presence, and we're here to make it simple and affordable.
            </p>
            <div className="pt-6 border-t border-gray-300">
              <p className="text-[#6B7280]">
                <strong className="text-gray-900">Why Cornerstone Digital Technologies:</strong> We combine cutting-edge technology with expert strategists to deliver results that matter. Our platform gives you the tools and support needed to succeed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
