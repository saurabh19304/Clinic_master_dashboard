import React from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldAlert, ArrowLeft } from 'lucide-react'

interface AccessDeniedProps {
  title?: string
  message?: string
  requiredPermission?: string | string[]
}

/**
 * AccessDenied: Reusable 403 Forbidden presentation for restricted routes and actions.
 */
export const AccessDenied: React.FC<AccessDeniedProps> = ({
  title = 'Access Restricted',
  message = 'You do not have the required permissions to access this administrative resource in your current facility.',
  requiredPermission,
}) => {
  const navigate = useNavigate()

  return (
    <section
      aria-label="Access Restricted"
      className="flex flex-1 flex-col items-center justify-center rounded-[24px] border border-slate-200/80 bg-white p-6 sm:p-10 shadow-2xs text-center"
    >
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 ring-8 ring-amber-50/50">
        <ShieldAlert className="h-7 w-7" />
      </div>

      <h1 className="text-xl font-bold tracking-tight text-slate-900">
        {title}
      </h1>

      <p className="mt-2 text-xs text-slate-500 max-w-md leading-relaxed">
        {message}
      </p>

      {requiredPermission && (
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-3 py-1 text-[11px] font-mono font-medium text-amber-800">
          <span>Required:</span>
          <span>{Array.isArray(requiredPermission) ? requiredPermission.join(', ') : requiredPermission}</span>
        </div>
      )}

      <div className="mt-6">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F56B3] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0E4FA4] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Dashboard</span>
        </button>
      </div>
    </section>
  )
}
