import React, { useState, useRef, useEffect } from 'react'
import { clsx } from 'clsx'

interface TooltipProps {
  children: React.ReactNode
  content: string | React.ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
  align?: 'start' | 'center' | 'end'
  delay?: number
  className?: string
  contentClassName?: string
}

const tooltipSides = {
  top: 'bottom-full left-1/2 transform -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 transform -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 transform -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 transform -translate-y-1/2 ml-2',
}

const tooltipAlignments = {
  start: '',
  center: '',
  end: '',
}

const Tooltip: React.FC<TooltipProps> = ({
  children,
  content,
  side = 'top',
  align = 'center',
  delay = 300,
  className,
  contentClassName,
}) => {
  const [isVisible, setIsVisible] = useState(false)
  const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)

  const showTooltip = () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
    }

    const id = setTimeout(() => setIsVisible(true), delay)
    setTimeoutId(id)
  }

  const hideTooltip = () => {
    if (timeoutId) {
      clearTimeout(timeoutId)
      setTimeoutId(null)
    }
    setIsVisible(false)
  }

  // Handle mouse events
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleMouseEnter = () => showTooltip()
    const handleMouseLeave = () => hideTooltip()
    const handleFocus = () => showTooltip()
    const handleBlur = () => hideTooltip()

    container.addEventListener('mouseenter', handleMouseEnter)
    container.addEventListener('mouseleave', handleMouseLeave)
    container.addEventListener('focus', handleFocus)
    container.addEventListener('blur', handleBlur)

    return () => {
      container.removeEventListener('mouseenter', handleMouseEnter)
      container.removeEventListener('mouseleave', handleMouseLeave)
      container.removeEventListener('focus', handleFocus)
      container.removeEventListener('blur', handleBlur)
    }
  }, [delay])

  // Handle keyboard navigation (escape key)
  useEffect(() => {
    if (!isVisible) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        hideTooltip()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isVisible])

  // Update tooltip position when visible
  useEffect(() => {
    if (!isVisible || !tooltipRef.current || !containerRef.current) return

    const tooltip = tooltipRef.current
    const container = containerRef.current

    // Reset tooltip styles
    tooltip.style.left = '0'
    tooltip.style.top = '0'
    tooltip.style.right = 'auto'
    tooltip.style.bottom = 'auto'
    tooltip.className = clsx(
      'absolute z-50 px-2 py-1 text-sm text-white bg-gray-900 rounded shadow-lg whitespace-nowrap pointer-events-none',
      'opacity-0 transition-opacity duration-200',
      contentClassName
    )

    // Force reflow to get correct dimensions
    tooltip.offsetHeight

    // Position the tooltip
    const containerRect = container.getBoundingClientRect()
    const tooltipRect = tooltip.getBoundingClientRect()
    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight

    let left = 0
    let top = 0

    switch (side) {
      case 'top':
        left = containerRect.left + containerRect.width / 2 - tooltipRect.width / 2
        top = containerRect.top - tooltipRect.height - 8
        break
      case 'bottom':
        left = containerRect.left + containerRect.width / 2 - tooltipRect.width / 2
        top = containerRect.bottom + 8
        break
      case 'left':
        left = containerRect.left - tooltipRect.width - 8
        top = containerRect.top + containerRect.height / 2 - tooltipRect.height / 2
        break
      case 'right':
        left = containerRect.right + 8
        top = containerRect.top + containerRect.height / 2 - tooltipRect.height / 2
        break
    }

    // Adjust for viewport boundaries
    if (left < 8) left = 8
    if (top < 8) top = 8
    if (left + tooltipRect.width > viewportWidth - 8) {
      left = viewportWidth - tooltipRect.width - 8
    }
    if (top + tooltipRect.height > viewportHeight - 8) {
      top = viewportHeight - tooltipRect.height - 8
    }

    tooltip.style.left = `${left}px`
    tooltip.style.top = `${top}px`
    tooltip.style.opacity = '1'
  }, [isVisible, side, content])

  return (
    <div ref={containerRef} className={clsx('relative inline-block', className)}>
      {children}

      {isVisible && content && (
        <div
          ref={tooltipRef}
          role="tooltip"
          className="pointer-events-none absolute z-50 whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-sm text-white opacity-0 shadow-lg transition-opacity duration-200"
        >
          {content}
        </div>
      )}
    </div>
  )
}

// Provider component for managing tooltip state globally
interface TooltipProviderProps {
  children: React.ReactNode
  delay?: number
}

const TooltipProvider: React.FC<TooltipProviderProps> = ({ children, delay = 300 }) => {
  return (
    <div data-tooltip-delay={delay} className="tooltip-provider">
      {children}
    </div>
  )
}

export { Tooltip, TooltipProvider }
export type { TooltipProps, TooltipProviderProps }
