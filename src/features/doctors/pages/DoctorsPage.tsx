import React from 'react'
import { PlaceholderPage } from '@/components/shared/PlaceholderPage'

export const DoctorsPage: React.FC = () => {
  return (
    <PlaceholderPage
      title="Doctor Management"
      route="/doctors"
      description="Practitioner roster, specialties, OPD/IPD consultation rights, and room schedules will be managed here."
    />
  )
}
