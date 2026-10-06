import React from 'react'
import { cn } from '@/lib/utils'

interface BrandLogoProps {
  collapsed?: boolean
  className?: string
  imgClassName?: string
}

/**
 * BrandLogo: Displays the official Welldone Health branding.
 * - Expanded: Full Welldone brand logo (/images/welldone.png)
 * - Collapsed: Official Welldone emblem icon (/favicon.svg)
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  collapsed = false,
  className,
  imgClassName,
}) => {
  if (collapsed) {
    return (
      <div className={cn('flex items-center justify-center select-none shrink-0', className)}>
        <img
          src="/favicon.svg"
          alt="Welldone Health"
          className={cn('h-8 w-8 object-contain', imgClassName)}
        />
      </div>
    )
  }

  return (
    <div className={cn('flex items-center select-none shrink-0', className)}>
      <img
        src="/images/welldone.png"
        alt="Welldone Health"
        className={cn('h-9 w-auto max-h-10 object-contain', imgClassName)}
      />
    </div>
  )
}
