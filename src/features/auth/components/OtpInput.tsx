import React, { useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface OtpInputProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  error?: boolean
  autoFocus?: boolean
  onComplete?: (code: string) => void
  className?: string
}

/**
 * Reusable 6-digit OTP input with individual split boxes, automatic focus advancement,
 * smart backspace navigation, numeric sanitization, and paste handling.
 */
export const OtpInput: React.FC<OtpInputProps> = ({
  value,
  onChange,
  disabled = false,
  error = false,
  autoFocus = true,
  onComplete,
  className,
}) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  // Ensure digits array is always 6 elements
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '')

  useEffect(() => {
    if (autoFocus && inputRefs.current[0] && !disabled) {
      inputRefs.current[0].focus()
    }
  }, [autoFocus, disabled])

  const handleChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value
    // Filter to numeric digits only
    const digit = rawVal.replace(/\D/g, '').slice(-1)

    const newDigits = [...digits]
    newDigits[index] = digit
    const newCombined = newDigits.join('').slice(0, 6)
    onChange(newCombined)

    // Advance focus if a digit was entered
    if (digit && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }

    if (newCombined.length === 6 && onComplete) {
      onComplete(newCombined)
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        // Current box is empty, jump back to previous box and clear it
        e.preventDefault()
        const newDigits = [...digits]
        newDigits[index - 1] = ''
        const newCombined = newDigits.join('')
        onChange(newCombined)
        inputRefs.current[index - 1]?.focus()
      } else if (digits[index]) {
        // Clear current box
        e.preventDefault()
        const newDigits = [...digits]
        newDigits[index] = ''
        const newCombined = newDigits.join('')
        onChange(newCombined)
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault()
      inputRefs.current[index - 1]?.focus()
    } else if (e.key === 'ArrowRight' && index < 5) {
      e.preventDefault()
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text')
    const numericOnly = pastedData.replace(/\D/g, '').slice(0, 6)
    if (!numericOnly) return

    onChange(numericOnly)

    // Focus appropriate box after paste
    const nextIndex = Math.min(numericOnly.length, 5)
    inputRefs.current[nextIndex]?.focus()

    if (numericOnly.length === 6 && onComplete) {
      onComplete(numericOnly)
    }
  }

  return (
    <div className={cn('flex items-center justify-between gap-2 sm:gap-2.5 select-none', className)}>
      {Array.from({ length: 6 }).map((_, index) => {
        const isFilled = Boolean(digits[index])
        return (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el
            }}
            type="text"
            inputMode="numeric"
            pattern="\d*"
            maxLength={1}
            disabled={disabled}
            value={digits[index]}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            aria-label={`Digit ${index + 1} of 6`}
            className={cn(
              'h-12 w-11 sm:h-13 sm:w-13 text-center text-xl font-bold font-mono rounded-xl border bg-white text-slate-900 transition-all outline-none',
              error
                ? 'border-red-300 bg-red-50/30 text-red-900 focus:border-red-500 focus:ring-3 focus:ring-red-500/15'
                : isFilled
                  ? 'border-[#0F56B3] bg-blue-50/20 text-[#0F56B3] ring-1 ring-[#0F56B3]/20'
                  : 'border-slate-200 hover:border-slate-300 focus:border-[#0F56B3] focus:ring-3 focus:ring-[#0F56B3]/15',
              disabled && 'bg-slate-50 text-slate-400 cursor-not-allowed border-slate-200'
            )}
          />
        )
      })}
    </div>
  )
}
