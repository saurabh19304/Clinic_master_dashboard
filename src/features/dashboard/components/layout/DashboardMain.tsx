import React from 'react'
import { ConsoleContainer } from '../console/ConsoleContainer'
import { cn } from '@/lib/utils'

interface DashboardMainProps {
  children?: React.ReactNode
  className?: string
  onResetLayout?: () => void
  onAddWidgets?: () => void
}

export const DashboardMain: React.FC<DashboardMainProps> = ({
  children,
  className,
  onResetLayout,
  onAddWidgets,
}) => {
  return (
    <main
      className={cn(
        'flex flex-1 flex-col overflow-y-auto bg-[#EDF2F7] px-4 pt-1 pb-5 sm:px-6 sm:pb-6',
        className
      )}
    >
      <ConsoleContainer
        onResetLayout={onResetLayout}
        onAddWidgets={onAddWidgets}
      >
        {children}
      </ConsoleContainer>
    </main>
  )
}
