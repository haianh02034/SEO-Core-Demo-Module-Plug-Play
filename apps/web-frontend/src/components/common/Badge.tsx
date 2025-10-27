import React from 'react'
import { clsx } from 'clsx'
import { Check } from 'lucide-react'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'
  size?: 'sm' | 'md' | 'lg'
  showDot?: boolean
  dismissible?: boolean
  onDismiss?: () => void
  icon?: React.ReactNode
}

const badgeVariants = {
  default: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
  secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
  destructive: 'bg-red-100 text-red-800 hover:bg-red-200',
  outline: 'border border-gray-300 bg-transparent text-gray-700 hover:bg-gray-50',
  success: 'bg-green-100 text-green-800 hover:bg-green-200',
  warning: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
}

const badgeSizes = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-2.5 py-1.5 text-sm',
  lg: 'px-3 py-2 text-base',
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className,
      variant = 'default',
      size = 'md',
      showDot = false,
      dismissible = false,
      onDismiss,
      icon,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <span
        ref={ref}
        className={clsx(
          'inline-flex items-center gap-1 rounded-full font-medium transition-colors',
          badgeVariants[variant],
          badgeSizes[size],
          className
        )}
        {...props}
      >
        {showDot && <span className="h-2 w-2 rounded-full bg-current opacity-50" />}

        {icon && <span className="flex-shrink-0">{icon}</span>}

        {children}

        {dismissible && (
          <button
            onClick={onDismiss}
            className="ml-1 rounded-full p-0.5 hover:bg-gray-400/20"
            aria-label="Dismiss"
          >
            <Check size={12} />
          </button>
        )}
      </span>
    )
  }
)

Badge.displayName = 'Badge'

// Status badge for user status
interface StatusBadgeProps {
  status: 'online' | 'offline' | 'away' | 'busy'
  showText?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  showText = true,
  size = 'md',
  className,
}) => {
  const statusConfig = {
    online: {
      variant: 'success' as const,
      text: 'Online',
      dot: true,
    },
    offline: {
      variant: 'secondary' as const,
      text: 'Offline',
      dot: false,
    },
    away: {
      variant: 'warning' as const,
      text: 'Away',
      dot: true,
    },
    busy: {
      variant: 'destructive' as const,
      text: 'Busy',
      dot: true,
    },
  }

  const config = statusConfig[status]

  return (
    <Badge
      variant={config.variant}
      size={size}
      showDot={config.dot && !showText}
      className={className}
    >
      {showText ? config.text : null}
    </Badge>
  )
}

export { Badge, StatusBadge }
export type { BadgeProps, StatusBadgeProps }
