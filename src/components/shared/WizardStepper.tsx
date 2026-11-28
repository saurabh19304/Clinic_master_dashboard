import React from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface WizardStepItem {
  id: number | string
  label: string
  description?: string
}

export interface WizardStepperProps {
  steps: WizardStepItem[]
  currentStep: number // 1-indexed (e.g. 1, 2, 3)
  onStepClick?: (stepNumber: number) => void
  isStepClickable?: boolean
  className?: string
}

/**
 * WizardStepper: Reusable 3-step horizontal workflow tracker matching Figma.
 *
 * States:
 * - Completed: Green circle with checkmark (#22C55E)
 * - Active: Blue circle with step number (#0F56B3)
 * - Pending: Grey circle with step number (#94A3B8 / slate-300)
 */
export const WizardStepper: React.FC<WizardStepperProps> = ({
  steps,
  currentStep,
  onStepClick,
  isStepClickable = false,
  className,
}) => {
  return (
    <nav
      aria-label="Progress Stepper"
      className={cn('flex flex-wrap items-center gap-4 sm:gap-8 select-none', className)}
    >
      {steps.map((step, index) => {
        const stepNumber = index + 1
        const isCompleted = stepNumber < currentStep
        const isActive = stepNumber === currentStep
        const isPending = stepNumber > currentStep
        const canClick = isStepClickable && onStepClick && (isCompleted || isActive)

        return (
          <div
            key={String(step.id)}
            className="flex items-center gap-2.5"
          >
            <button
              type="button"
              disabled={!canClick}
              onClick={() => canClick && onStepClick?.(stepNumber)}
              className={cn(
                'group flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F56B3] rounded-full',
                canClick ? 'cursor-pointer' : 'cursor-default'
              )}
            >
              {/* Step Circle Badge */}
              <div
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all shadow-2xs',
                  isCompleted && 'bg-[#22C55E] text-white',
                  isActive && 'bg-[#0F56B3] text-white ring-4 ring-[#0F56B3]/15',
                  isPending && 'border border-slate-300 bg-white text-slate-400'
                )}
              >
                {isCompleted ? (
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                ) : (
                  <span>{stepNumber}</span>
                )}
              </div>

              {/* Step Label */}
              <div className="flex flex-col">
                <span
                  className={cn(
                    'text-xs transition-colors whitespace-nowrap',
                    isCompleted && 'font-semibold text-slate-700',
                    isActive && 'font-bold text-slate-900',
                    isPending && 'font-medium text-slate-400'
                  )}
                >
                  {step.label}
                </span>
                {step.description && (
                  <span className="text-[10px] text-slate-400 hidden lg:inline">
                    {step.description}
                  </span>
                )}
              </div>
            </button>
          </div>
        )
      })}
    </nav>
  )
}
