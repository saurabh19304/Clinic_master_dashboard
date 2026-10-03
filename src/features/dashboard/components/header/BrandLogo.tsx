import React from 'react'
import { cn } from '@/lib/utils'

interface BrandLogoProps {
  collapsed?: boolean
  className?: string
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  collapsed = false,
  className,
}) => {
  return (
    <div className={cn('flex items-center gap-2.5 select-none shrink-0', className)}>
      {/* Brand Shield Logo with Medical Cross */}
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F56B3] text-white shadow-xs shrink-0">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-5 w-5"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Shield Outline */}
          <path
            d="M12 2.5L4.5 5.5V11.5C4.5 16.5 7.7 20.8 12 21.8C16.3 20.8 19.5 16.5 19.5 11.5V5.5L12 2.5Z"
            fill="currentColor"
            fillOpacity="0.18"
          />
          <path
            d="M12 2.5L4.5 5.5V11.5C4.5 16.5 7.7 20.8 12 21.8C16.3 20.8 19.5 16.5 19.5 11.5V5.5L12 2.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Medical Cross */}
          <path
            d="M12 7.5V15.5M8 11.5H16"
            stroke="white"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Brand Name matching Figma "Well-done Health" */}
      {!collapsed && (
        <span className="text-[17px] font-bold tracking-tight text-[#0B2545] whitespace-nowrap">
          Well-done Health
        </span>
      )}
    </div>
  )
}
