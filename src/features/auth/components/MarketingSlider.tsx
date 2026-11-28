import React, { useState, useEffect, useCallback } from 'react'

const SLIDER_IMAGES = [
  'https://d10xay0j85xemm.cloudfront.net/utils/login_image_1.png',
  'https://d10xay0j85xemm.cloudfront.net/utils/login_image_2.png',
  'https://d10xay0j85xemm.cloudfront.net/utils/login_image_3.png',
  'https://d10xay0j85xemm.cloudfront.net/utils/login_image_4.png',
]

const SLIDE_INTERVAL_MS = 4500

/**
 * MarketingSlider: Right-side feature carousel matching the existing Welldone OPD login screen.
 * Displays official Welldone clinical platform highlights with smooth transitions and dot indicators.
 */
export const MarketingSlider: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  const goToNextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % SLIDER_IMAGES.length)
  }, [])

  useEffect(() => {
    if (isPaused) return
    const timer = setInterval(goToNextSlide, SLIDE_INTERVAL_MS)
    return () => clearInterval(timer)
  }, [isPaused, goToNextSlide])

  return (
    <div
      className="relative flex h-full w-full max-w-lg flex-col items-center justify-center p-6 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Slide Image Viewport */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-white/60 shadow-lg shadow-slate-200/50 ring-1 ring-slate-200/80">
        {SLIDER_IMAGES.map((url, idx) => {
          const isActive = idx === currentIndex
          return (
            <div
              key={url}
              className={`absolute inset-0 flex items-center justify-center p-4 transition-opacity duration-700 ease-in-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={url}
                alt={`Welldone Health Feature ${idx + 1}`}
                className="h-full w-full object-contain"
                loading={idx === 0 ? 'eager' : 'lazy'}
                onError={(e) => {
                  // Fallback to subtle placeholder if CDN is temporarily unavailable
                  const target = e.currentTarget
                  target.style.display = 'none'
                }}
              />
            </div>
          )
        })}
      </div>

      {/* Navigation Dot Indicators */}
      <div className="mt-6 flex items-center gap-2">
        {SLIDER_IMAGES.map((_, idx) => {
          const isActive = idx === currentIndex
          return (
            <button
              key={idx}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => setCurrentIndex(idx)}
              className={`h-2 transition-all rounded-full cursor-pointer ${
                isActive
                  ? 'w-6 bg-[#0F56B3]'
                  : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          )
        })}
      </div>
    </div>
  )
}
