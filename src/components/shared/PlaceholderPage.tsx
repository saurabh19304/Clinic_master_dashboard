import React from 'react'

interface PlaceholderPageProps {
  title: string
  route: string
  description: string
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  title,
  route,
  description,
}) => {
  return (
    <section
      aria-label={title}
      className="flex flex-1 flex-col rounded-[24px] border border-slate-200/80 bg-white p-6 sm:p-7 shadow-2xs"
    >
      <div className="flex flex-col gap-1 border-b border-slate-100 pb-5">
        <div className="flex items-center gap-2">
          <h1 className="text-xl sm:text-[22px] font-bold tracking-tight text-[#1E293B]">
            {title}
          </h1>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-mono font-medium text-slate-500">
            {route}
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Control Center & Management Foundation
        </p>
      </div>

      <div className="flex flex-1 items-center justify-center p-8">
        <div className="max-w-md rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
          <p className="text-sm font-semibold text-slate-700">{title}</p>
          <p className="mt-1.5 text-xs text-slate-400">{description}</p>
          <div className="mt-4 inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-[11px] font-medium text-[#0F56B3]">
            Architecture Step 1: Route & Shell Established
          </div>
        </div>
      </div>
    </section>
  )
}
