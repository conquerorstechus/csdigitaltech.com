'use client'

import { X } from "lucide-react"

export function FeaturesSection() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card 1: Monthly delivery */}
          <div className="group bg-gradient-to-br from-[#F9FAFB] to-gray-50 border border-gray-300 rounded-2xl p-8 hover:shadow-lg transition-all hover:scale-105 duration-300">
            <div className="mb-6">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#F00084] bg-[#F3F4F6] rounded-full mb-4">
                Done for you
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-gray-900">
                A monthly marketing team, without hiring one
              </h3>
            </div>

            <div className="space-y-3">
              {[
                "Flyers designed in your branding",
                "Emails written and laid out",
                "SEO blog posts for your site",
                "Local SEO work listed in your plan",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 p-3 bg-white/80 rounded-lg border border-gray-200"
                >
                  <span className="text-sm text-gray-900 font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Say goodbye to the old way */}
          <div className="group bg-gradient-to-br from-red-50 to-orange-50 border border-red-200 rounded-2xl p-8 hover:shadow-lg transition-all hover:scale-105 duration-300">
            <div className="mb-6">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-red-700 bg-red-100 rounded-full mb-4">
                The Old Way
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Say goodbye to the old way
              </h3>
            </div>

            <div className="space-y-3">
              {[
                "Searching for freelancers",
                "Slow turnaround times",
                "Expensive agencies",
                "Dozens of interviews",
                "Still having no one to hire",
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3 bg-white/60 rounded-lg hover:bg-white/80 transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-red-200 flex items-center justify-center flex-shrink-0">
                    <X className="w-4 h-4 text-red-600" />
                  </div>
                  <span className="text-sm text-gray-900 font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 3: Tech built for easy collaboration */}
          <div className="group bg-gradient-to-br from-[#F9FAFB] to-slate-50 border border-gray-300 rounded-2xl p-8 hover:shadow-lg transition-all hover:scale-105 duration-300">
            <div className="mb-6">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#F00084] bg-[#F3F4F6] rounded-full mb-4">
                Collaboration
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Tech built for easy collaboration
              </h3>
            </div>

            <div className="space-y-4">
              {[
                { sender: "designer", message: "Here's the first design concept", align: "left" },
                { sender: "client", message: "Love it! Let me review with the team", align: "right" },
                { sender: "designer", message: "Perfect! Ready to make changes", align: "left" },
              ].map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 ${msg.align === "right" ? "justify-end" : "justify-start"}`}
                >
                  {msg.align === "left" && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex-shrink-0" />
                  )}
                  <div
                    className={`max-w-xs rounded-lg p-3 ${
                      msg.align === "right"
                        ? "bg-[#F00084] text-white rounded-br-none"
                        : "bg-white border border-gray-300 rounded-bl-none"
                    }`}
                  >
                    <p className="text-sm">{msg.message}</p>
                  </div>
                  {msg.align === "right" && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-brand-magenta flex-shrink-0" />
                  )}
                </div>
              ))}

              <div className="flex gap-2 pt-4 border-t border-gray-200">
                <button className="flex-1 px-3 py-2 text-sm font-medium text-[#F00084] bg-[#F3F4F6] rounded-lg hover:bg-gray-300 transition-colors">
                  Approve
                </button>
                <button className="flex-1 px-3 py-2 text-sm font-medium text-[#6B7280] bg-[#F9FAFB] rounded-lg hover:bg-gray-100 transition-colors">
                  Decline
                </button>
              </div>
            </div>
          </div>

          {/* Card 4: Flexible subscription model */}
          <div className="group bg-gradient-to-br from-[#F9FAFB] to-[#F3F4F6] border border-gray-300 rounded-2xl p-8 hover:shadow-lg transition-all hover:scale-105 duration-300">
            <div className="mb-6">
              <span className="inline-block px-3 py-1 text-xs font-semibold text-[#F00084] bg-[#F3F4F6] rounded-full mb-4">
                Subscription Based
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Flexible subscription model
              </h3>
            </div>

            <div className="space-y-3">
              {[
                { label: "Switch plans", icon: "↕️" },
                { label: "Cancel anytime", icon: "✕" },
                { label: "CRM included", icon: "📋" },
                { label: "No long-term contract", icon: "✓" },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-4 bg-white/60 rounded-lg hover:bg-white/80 transition-colors border border-white"
                >
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#F00084] to-[#F00084] flex items-center justify-center text-lg flex-shrink-0">
                    {item.icon}
                  </div>
                  <span className="text-sm font-semibold text-gray-900">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
