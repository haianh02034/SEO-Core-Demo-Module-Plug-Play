import React from 'react'
import { clsx } from 'clsx'
import { Check, X } from 'lucide-react'
import { checkPasswordStrength } from '@/utils/validation'

interface PasswordStrengthIndicatorProps {
  password: string
  showHints?: boolean
  className?: string
}

const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({
  password,
  showHints = false,
  className,
}) => {
  const { score, level, suggestions } = checkPasswordStrength(password)

  const strengthColors = {
    weak: 'bg-red-500',
    fair: 'bg-yellow-500',
    good: 'bg-blue-500',
    strong: 'bg-green-500',
  }

  const strengthLabels = {
    weak: 'Weak',
    fair: 'Fair',
    good: 'Good',
    strong: 'Strong',
  }

  const getProgressWidth = (score: number): string => {
    // Map score (0-7) to percentage
    const percentage = Math.min((score / 7) * 100, 100)
    return `${percentage}%`
  }

  const requirements = [
    {
      key: 'length',
      label: 'At least 8 characters',
      met: password.length >= 8,
    },
    {
      key: 'uppercase',
      label: 'One uppercase letter',
      met: /[A-Z]/.test(password),
    },
    {
      key: 'lowercase',
      label: 'One lowercase letter',
      met: /[a-z]/.test(password),
    },
    {
      key: 'number',
      label: 'One number',
      met: /\d/.test(password),
    },
    {
      key: 'special',
      label: 'One special character',
      met: /[@$!%*?&]/.test(password),
    },
  ]

  return (
    <div className={clsx('space-y-2', className)}>
      {/* Strength bar */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-700">Password strength</span>
          <span
            className={clsx('font-medium', {
              'text-red-600': level === 'weak',
              'text-yellow-600': level === 'fair',
              'text-blue-600': level === 'good',
              'text-green-600': level === 'strong',
            })}
          >
            {strengthLabels[level]}
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className={clsx(
              'h-full transition-all duration-300 ease-in-out',
              strengthColors[level]
            )}
            style={{ width: getProgressWidth(score) }}
          />
        </div>
      </div>

      {/* Requirements checklist */}
      {showHints && password && (
        <div className="space-y-1">
          {requirements.map((requirement) => (
            <div key={requirement.key} className="flex items-center text-sm">
              {requirement.met ? (
                <Check size={16} className="mr-2 flex-shrink-0 text-green-600" />
              ) : (
                <X size={16} className="mr-2 flex-shrink-0 text-red-600" />
              )}
              <span className={requirement.met ? 'text-green-700' : 'text-gray-600'}>
                {requirement.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Suggestions */}
      {showHints && password && suggestions.length > 0 && (
        <div className="rounded-md bg-gray-50 p-3 text-sm text-gray-600">
          <p className="mb-1 font-medium text-gray-700">Suggestions to improve your password:</p>
          <ul className="list-inside list-disc space-y-1">
            {suggestions.map((suggestion, index) => (
              <li key={index}>{suggestion}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

// Simplified version for inline use
interface SimplePasswordStrengthIndicatorProps {
  password: string
  className?: string
}

const SimplePasswordStrengthIndicator: React.FC<SimplePasswordStrengthIndicatorProps> = ({
  password,
  className,
}) => {
  const { level, score } = checkPasswordStrength(password)

  const getDots = () => {
    const totalDots = 4
    const filledDots = Math.min(Math.floor((score / 7) * totalDots), totalDots)

    return Array.from({ length: totalDots }, (_, index) => (
      <div
        key={index}
        className={clsx(
          'h-2 w-2 rounded-full',
          index < filledDots ? strengthColors[level] : 'bg-gray-200'
        )}
      />
    ))
  }

  return <div className={clsx('flex gap-1', className)}>{getDots()}</div>
}

const strengthColors = {
  weak: 'bg-red-500',
  fair: 'bg-yellow-500',
  good: 'bg-blue-500',
  strong: 'bg-green-500',
}

export { PasswordStrengthIndicator, SimplePasswordStrengthIndicator }
export type { PasswordStrengthIndicatorProps, SimplePasswordStrengthIndicatorProps }
