import React from 'react'
import { BrandLogo } from '@/features/dashboard/components/header/BrandLogo'
import { MarketingSlider } from './MarketingSlider'

interface AuthLayoutProps {
  children: React.ReactNode
}

/**
 * AuthLayout: Split-screen authentication layout matching the existing Welldone OPD experience.
 *
 * Structure:
 * - Left column (100% width on mobile/tablet, 50% on desktop):
 *   - Top Welldone branding logo
 *   - Centered form container (max-w-[420px])
 *   - Security / portal footer note
 * - Right column (hidden on mobile, 50% on desktop):
 *   - Marketing feature slider showcasing Welldone Health platform modules
 */
export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
  return (
    <div className="flex min-h-screen w-full bg-white text-slate-900 antialiased overflow-x-hidden">
      {/* 1. Left Column: Interactive Auth Form */}
      <div className="flex w-full flex-col justify-between px-6 py-6 sm:px-12 sm:py-8 lg:w-1/2 lg:px-16 lg:py-10">
        {/* Brand Header */}
        <div className="flex items-center justify-between">
          <a
            href="https://practice.welldonehealth.in/"
            className="flex items-center gap-2 focus-visible:outline-none"
            title="Welldone Health"
          >
            <img
              src="/images/welldone.png"
              alt="Welldone Health"
              className="h-10 w-auto object-contain sm:h-12"
              onError={(e) => {
                // Fallback to BrandLogo SVG if image file is not accessible
                e.currentTarget.style.display = 'none'
              }}
            />
            {/* Fallback SVG when image not loaded */}
            <BrandLogo className="sm:hidden" />
          </a>
        </div>

        {/* Center Container: Form Slot */}
        <div className="my-auto flex w-full flex-col items-center justify-center py-6">
          <div className="w-full max-w-[420px]">
            {children}
          </div>
        </div>

        {/* Bottom Security Note */}
        <div className="pt-4 text-center sm:text-left">
          <p className="text-[11px] text-slate-400">
            Healthcare staff portal • Secured by Welldone Health Identity
          </p>
        </div>
      </div>

      {/* 2. Right Column: Platform Feature Slider (Desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-[#F7FAFF] border-l border-slate-100 p-8">
        <MarketingSlider />
      </div>
    </div>
  )
}
