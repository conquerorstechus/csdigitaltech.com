'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { SCHEDULE_APPOINTMENT_URL } from '@/lib/marketing/utils'
import { MARKETING_FAQ_ITEMS as faqItems } from '@/components/marketing/faq-items'

export function FAQSection() {
  const [openId, setOpenId] = useState<number | null>(1)

  const toggleFAQ = (id: number) => {
    setOpenId(openId === id ? null : id)
  }

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#F9FAFB]">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
          <p className="text-[#6B7280] max-w-2xl mx-auto">
            Find answers to common questions about our digital marketing, web development, and creative services.
          </p>
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {faqItems.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:border-[#F00084] transition-colors"
            >
              <button
                onClick={() => toggleFAQ(item.id)}
                className="w-full flex items-center justify-between p-6 hover:bg-[#F9FAFB] transition-colors text-left"
              >
                <span className="text-lg font-semibold text-gray-900 pr-4">{item.question}</span>
                <ChevronDown
                  className={`w-5 h-5 text-[#F00084] flex-shrink-0 transition-transform duration-300 ${
                    openId === item.id ? 'transform rotate-180' : ''
                  }`}
                />
              </button>

              {/* Answer */}
              {openId === item.id && (
                <div className="px-6 pb-6 border-t border-gray-200">
                  <p className="text-[#6B7280] leading-relaxed">{item.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 text-center">
          <p className="text-[#6B7280] mb-4">
            Still have questions? We're here to help!
          </p>
          <a href={SCHEDULE_APPOINTMENT_URL} target="_blank" rel="noopener noreferrer">
            <button className="px-8 py-3 bg-[#F00084] text-white font-semibold rounded-lg hover:bg-[#C4006C] transition-colors">
              Schedule a Free Demo Call
            </button>
          </a>
        </div>
      </div>
    </section>
  )
}
