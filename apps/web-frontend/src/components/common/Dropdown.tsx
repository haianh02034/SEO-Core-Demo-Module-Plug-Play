import React, { useState, useRef, useEffect } from 'react'
import { clsx } from 'clsx'
import { ChevronDown, Check } from 'lucide-react'
import { useClickOutside } from '@/hooks/useClickOutside'

interface DropdownProps {
  trigger: React.ReactNode
  children: React.ReactNode
  align?: 'start' | 'end' | 'center'
  side?: 'top' | 'bottom'
  className?: string
  onOpenChange?: (open: boolean) => void
}

interface DropdownMenuProps {
  children: React.ReactNode
  className?: string
}

interface DropdownItemProps {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  className?: string
  icon?: React.ReactNode
}

interface DropdownSeparatorProps {
  className?: string
}

const dropdownAlignments = {
  start: 'left-0',
  end: 'right-0',
  center: 'left-1/2 transform -translate-x-1/2',
}

const dropdownSides = {
  top: 'bottom-full mb-1',
  bottom: 'top-full mt-1',
}

const Dropdown: React.FC<DropdownProps> = ({
  trigger,
  children,
  align = 'start',
  side = 'bottom',
  className,
  onOpenChange,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const handleToggle = () => {
    const newOpen = !isOpen
    setIsOpen(newOpen)
    onOpenChange?.(newOpen)
  }

  const handleClose = () => {
    setIsOpen(false)
    onOpenChange?.(false)
  }

  useClickOutside(menuRef, handleClose, isOpen)

  // Close dropdown when clicking trigger
  useEffect(() => {
    const handleTriggerClick = (event: MouseEvent) => {
      if (triggerRef.current?.contains(event.target as Node)) {
        event.stopPropagation()
        handleToggle()
      }
    }

    document.addEventListener('mousedown', handleTriggerClick)
    return () => document.removeEventListener('mousedown', handleTriggerClick)
  }, [isOpen])

  return (
    <div className={clsx('relative inline-block', className)}>
      <button
        ref={triggerRef}
        type="button"
        className="flex items-center justify-center"
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        {trigger}
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          className={clsx(
            'absolute z-50 min-w-[200px] rounded-md border border-gray-200 bg-white py-1 shadow-lg',
            dropdownSides[side],
            dropdownAlignments[align]
          )}
          role="menu"
        >
          {children}
        </div>
      )}
    </div>
  )
}

const DropdownMenu: React.FC<DropdownMenuProps> = ({ children, className }) => {
  return <div className={className}>{children}</div>
}

const DropdownItem: React.FC<DropdownItemProps> = ({
  children,
  onClick,
  disabled = false,
  className,
  icon,
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        'flex w-full items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:bg-gray-100 focus:text-gray-900 focus:outline-none',
        disabled && 'pointer-events-none opacity-50',
        className
      )}
      role="menuitem"
    >
      {icon && <span className="mr-2">{icon}</span>}
      {children}
    </button>
  )
}

const DropdownSeparator: React.FC<DropdownSeparatorProps> = ({ className }) => {
  return <div className={clsx('my-1 h-px bg-gray-200', className)} role="separator" />
}

// Compound component for selectable items
const DropdownSelect: React.FC<{
  options: { label: string; value: string; icon?: React.ReactNode }[]
  value?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  className?: string
}> = ({ options, value, onValueChange, placeholder = 'Select option...', className }) => {
  const selectedOption = options.find((option) => option.value === value)

  return (
    <Dropdown
      trigger={
        <div
          className={clsx(
            'flex items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm',
            'hover:border-gray-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500',
            className
          )}
        >
          <span className={selectedOption ? 'text-gray-900' : 'text-gray-500'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown size={16} className="ml-2 text-gray-400" />
        </div>
      }
    >
      {options.map((option) => (
        <DropdownItem
          key={option.value}
          onClick={() => onValueChange?.(option.value)}
          icon={option.icon}
        >
          <div className="flex w-full items-center justify-between">
            <span>{option.label}</span>
            {value === option.value && <Check size={16} className="text-blue-600" />}
          </div>
        </DropdownItem>
      ))}
    </Dropdown>
  )
}

export { Dropdown, DropdownMenu, DropdownItem, DropdownSeparator, DropdownSelect }
export type { DropdownProps, DropdownMenuProps, DropdownItemProps, DropdownSeparatorProps }
