import React from 'react'
import { ConsoleContainer } from '../components/console/ConsoleContainer'

/**
 * DashboardPage: Dedicated page component for the /dashboard route.
 * Preserves the existing Master Dashboard console canvas and action controls.
 */
export const DashboardPage: React.FC = () => {
  return (
    <ConsoleContainer
      title="Welldone Console"
      onResetLayout={() => {
        // Layout reset trigger (Zustand state will handle in future step)
      }}
      onAddWidgets={() => {
        // Add widgets dialog trigger (Zustand state will handle in future step)
      }}
    />
  )
}
