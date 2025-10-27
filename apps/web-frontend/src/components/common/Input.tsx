import React, { useState } from 'react'
import { clsx } from 'clsx'
import { Eye, EyeOff, Search, X } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  showPasswordToggle?: boolean
  clearable?: boolean
  onClear?: () => void
  debounced?: boolean
  debounceDelay?: number
  onDebouncedChange?: (value: string) => void
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      showPasswordToggle = false,
      clearable = false,
      onClear,
      debounced = false,
      debounceDelay = 300,
      onDebouncedChange,
      type = 'text',
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false)
    const [internalValue, setInternalValue] = useState(String(value || ''))

    // Debounced value for search inputs
    const debouncedValue = useDebounce(internalValue, debounceDelay)

    React.useEffect(() => {
      if (debounced && onDebouncedChange && debouncedValue !== value) {
        onDebouncedChange(debouncedValue)
      }
    }, [debouncedValue, onDebouncedChange, debounced, value])

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = event.target.value
      setInternalValue(newValue)

      if (!debounced && onChange) {
        onChange(event)
      }
    }

    const handleClear = () => {
      setInternalValue('')
      if (onClear) {
        onClear()
      } else if (onChange) {
        const event = {
          target: { value: '' },
        } as React.ChangeEvent<HTMLInputElement>
        onChange(event)
      }
    }

    const inputType = showPasswordToggle && showPassword ? 'text' : type
    const hasLeftContent = leftIcon || (type === 'search' && !leftIcon)
    const hasRightContent = rightIcon || showPasswordToggle || (clearable && internalValue)

    return (
      <div className="space-y-1">
        {label && <label className="block text-sm font-medium text-gray-700">{label}</label>}

        <div className="relative">
          {/* Left icon */}
          {hasLeftContent && (
            <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
              {leftIcon || (type === 'search' && <Search size={16} className="text-gray-400" />)}
            </div>
          )}

          <input
            ref={ref}
            type={inputType}
            value={debounced ? internalValue : value}
            onChange={handleChange}
            className={clsx(
              'block w-full rounded-md border bg-white px-3 py-2 text-sm placeholder-gray-400 shadow-sm transition-colors',
              'focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500',
              {
                'border-red-300 focus:border-red-500 focus:ring-red-500': error,
                'border-gray-300': !error,
                'pl-10': hasLeftContent,
                'pr-10': hasRightContent,
                'pr-20': showPasswordToggle || (clearable && internalValue),
              },
              className
            )}
            {...props}
          />

          {/* Right content */}
          {hasRightContent && (
            <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center space-x-2">
              {/* Clear button */}
              {clearable && internalValue && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  <X size={16} />
                </button>
              )}

              {/* Password toggle */}
              {showPasswordToggle && (
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              )}

              {/* Custom right icon */}
              {rightIcon && !showPasswordToggle && !(clearable && internalValue) && (
                <div className="pointer-events-none">{rightIcon}</div>
              )}
            </div>
          )}
        </div>

        {/* Helper text or error message */}
        {(helperText || error) && (
          <p
            className={clsx('text-sm', {
              'text-gray-500': helperText && !error,
              'text-red-600': error,
            })}
          >
            {error || helperText}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'

// Specialized search input
interface SearchInputProps extends Omit<InputProps, 'type' | 'debounced'> {
  onSearch?: (value: string) => void
  debounceDelay?: number
}

const SearchInput: React.FC<SearchInputProps> = ({
  onSearch,
  debounceDelay = 300,
  placeholder = 'Search...',
  ...props
}) => {
  const handleDebouncedChange = (value: string) => {
    onSearch?.(value)
  }

  return (
    <Input
      type="text"
      placeholder={placeholder}
      debounced
      debounceDelay={debounceDelay}
      onDebouncedChange={handleDebouncedChange}
      clearable
      {...props}
    />
  )
}

export { Input, SearchInput }
export type { InputProps, SearchInputProps }
