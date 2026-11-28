import React from 'react'
import { Outlet } from 'react-router-dom'
import { cn } from '@/lib/utils'

interface DashboardMainProps {
  children?: React.ReactNode
  className?: string
}

export const DashboardMain: React.FC<DashboardMainProps> = ({
  children,
  className,
}) => {
  return (
    <main
      className={cn(
        'flex flex-1 flex-col overflow-y-auto bg-[#EDF2F7] px-4 pt-1 pb-5 sm:px-6 sm:pb-6',
        className
      )}
    >
      {children ?? <Outlet />}
    </main>
  )
}
