import React from 'react'
import { ConsoleContainer } from '../components/console/ConsoleContainer'
import { DashboardWelcomeBanner } from '../components/welcome/DashboardWelcomeBanner'
import { AvailableDashboardsWidget } from '../components/modules/AvailableDashboardsWidget'

/**
 * DashboardPage: Dedicated page component for the /dashboard route.
 * Renders the Welldone Console housing the Welcome Banner and the
 * Available Dashboards widget according to the Figma design specification.
 */
export const DashboardPage: React.FC = () => {
  return (
    <ConsoleContainer
      title="Welldone Console"
      onResetLayout={() => {
        // Layout reset trigger
      }}
      onAddWidgets={() => {
        // Add widgets dialog trigger
      }}
    >
      <div className="space-y-6">
        {/* 1. Contextual Welcome Banner */}
        <DashboardWelcomeBanner />

        {/* 2. Available Dashboards Widget */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AvailableDashboardsWidget />
        </div>
      </div>
    </ConsoleContainer>
  )
}
