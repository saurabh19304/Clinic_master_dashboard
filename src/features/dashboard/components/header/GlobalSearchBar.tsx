import React, { useState } from 'react'
import { Search } from 'lucide-react'
import { cn } from '@/lib/utils'

interface GlobalSearchBarProps {
  className?: string
  placeholder?: string
  onSearch?: (query: string) => void
}

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  className,
  placeholder = 'Search anything.....',
  onSearch,
}) => {
  const [query, setQuery] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setQuery(val)
    if (onSearch) {
      onSearch(val)
    }
  }

  return (
    <div
      className={cn(
        'relative flex w-full max-w-[540px] items-center',
        className
      )}
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
        <Search className="h-4 w-4" />
      </div>
      <input
        type="text"
        value={query}
        onChange={handleChange}
        placeholder={placeholder}
        className="h-10 w-full rounded-full border border-slate-200/90 bg-white/90 pl-10 pr-4 text-[13.5px] text-slate-700 placeholder:text-slate-400/90 shadow-2xs transition-all focus:border-[#0F56B3]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F56B3]/15"
      />
    </div>
  )
}
