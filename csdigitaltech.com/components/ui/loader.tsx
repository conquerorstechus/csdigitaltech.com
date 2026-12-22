'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'

const Loader = () => {
  const [isLoading, setIsLoading] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const handleStart = () => setIsLoading(true)
    const handleComplete = () => {
      setTimeout(() => setIsLoading(false), 400)
    }

    handleStart()
    handleComplete()
  }, [pathname])

  if (!isLoading) return null

  return (
    <div className='fixed inset-0 bg-white/90 backdrop-blur-sm z-[70] flex items-center justify-center'>
      <div className='relative w-24 h-24'>
        {/* Outer ring */}
        <div
          className='absolute inset-0 border-4 border-transparent rounded-full animate-spin-slow'
          style={{
            borderTopColor: '#F00084',
            borderRightColor: '#0064F0',
            borderBottomColor: '#001028',
            borderLeftColor: '#847868'
          }}
        ></div>

        {/* Middle ring */}
        <div
          className='absolute inset-3 border-4 border-transparent rounded-full animate-spin'
          style={{
            borderTopColor: '#0064F0',
            borderRightColor: '#001028',
            borderBottomColor: '#847868',
            borderLeftColor: '#F00084'
          }}
        ></div>

        {/* Inner ring */}
        <div
          className='absolute inset-6 border-4 border-transparent rounded-full animate-spin-fast'
          style={{
            borderTopColor: '#001028',
            borderRightColor: '#847868',
            borderBottomColor: '#F00084',
            borderLeftColor: '#0064F0'
          }}
        ></div>
      </div>

      {/* Custom animations */}
      <style jsx>{`
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        .animate-spin-fast {
          animation: spin 0.8s linear infinite;
        }
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  )
}

export default Loader
