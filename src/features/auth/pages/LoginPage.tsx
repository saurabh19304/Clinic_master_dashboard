import React from 'react'
import { Link } from 'react-router-dom'
import { BrandLogo } from '@/features/dashboard/components/header/BrandLogo'

/**
 * LoginPage: Placeholder page for /login.
 * The complete Master Dashboard authentication flow and UI will be built in Step 2.
 */
export const LoginPage: React.FC = () => {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#EDF2F7] px-4 text-slate-900 antialiased">
      <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-xs text-center">
        <div className="mb-6 flex justify-center">
          <BrandLogo />
        </div>

        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          Master Dashboard Login
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Placeholder page for the Master Dashboard authentication screen.
          Full login UI and validation will be implemented in the next step.
        </p>

        <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-xs text-slate-600">
          <p className="font-semibold text-slate-700">Development Mode Active</p>
          <p className="mt-1 text-slate-500">
            Protected routes bypass login during Step 1.
          </p>
        </div>

        <div className="mt-6">
          <Link
            to="/dashboard"
            className="inline-flex h-9 items-center justify-center rounded-full bg-[#0F56B3] px-5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#0F56B3]/90"
          >
            Enter Master Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
