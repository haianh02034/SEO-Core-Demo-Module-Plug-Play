import React from 'react'
import { clsx } from 'clsx'
import { User } from '@/types/auth'

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  user?: Partial<User>
  src?: string
  alt?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  showStatus?: boolean
  status?: 'online' | 'offline' | 'away'
  fallback?: string
}

const avatarSizes = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-sm',
  md: 'w-10 h-10 text-base',
  lg: 'w-12 h-12 text-lg',
  xl: 'w-16 h-16 text-xl',
}

const statusSizes = {
  xs: 'w-2 h-2',
  sm: 'w-2.5 h-2.5',
  md: 'w-3 h-3',
  lg: 'w-3.5 h-3.5',
  xl: 'w-4 h-4',
}

const statusColors = {
  online: 'bg-green-500',
  offline: 'bg-gray-400',
  away: 'bg-yellow-500',
}

const getInitials = (user?: Partial<User>): string => {
  if (!user) return '?'

  const firstInitial = user.first_name?.charAt(0)?.toUpperCase() || ''
  const lastInitial = user.last_name?.charAt(0)?.toUpperCase() || ''

  return firstInitial + lastInitial || user.username?.charAt(0)?.toUpperCase() || '?'
}

const getStatusFromUser = (user?: Partial<User>): 'online' | 'offline' | 'away' => {
  return user?.is_online ? 'online' : 'away'
}

const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  (
    { className, user, src, alt, size = 'md', showStatus = false, status, fallback, ...props },
    ref
  ) => {
    const initials = fallback || getInitials(user)
    const userStatus = status || (user ? getStatusFromUser(user) : 'offline')

    const statusSize = statusSizes[size]
    const statusColor = statusColors[userStatus]

    return (
      <div ref={ref} className={clsx('relative inline-block', className)} {...props}>
        {src ? (
          <img
            src={src}
            alt={alt || `${user?.first_name} ${user?.last_name}` || 'Avatar'}
            className={clsx('rounded-full object-cover', avatarSizes[size])}
          />
        ) : (
          <div
            className={clsx(
              'flex items-center justify-center rounded-full bg-gray-300 font-medium text-white',
              avatarSizes[size]
            )}
          >
            {initials}
          </div>
        )}

        {showStatus && userStatus && (
          <div
            className={clsx(
              'absolute bottom-0 right-0 rounded-full border-2 border-white',
              statusSize,
              statusColor
            )}
            title={`${userStatus.charAt(0).toUpperCase() + userStatus.slice(1)}`}
          />
        )}
      </div>
    )
  }
)

Avatar.displayName = 'Avatar'

// Group avatar component for multiple users
interface AvatarGroupProps {
  users: Partial<User>[]
  max?: number
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  showMore?: boolean
  className?: string
}

const AvatarGroup: React.FC<AvatarGroupProps> = ({
  users,
  max = 3,
  size = 'md',
  showMore = true,
  className,
}) => {
  const visibleUsers = users.slice(0, max)
  const remainingCount = users.length - max

  return (
    <div className={clsx('flex -space-x-2', className)}>
      {visibleUsers.map((user, index) => (
        <Avatar key={user.id || index} user={user} size={size} className="border-2 border-white" />
      ))}

      {showMore && remainingCount > 0 && (
        <div
          className={clsx(
            'flex items-center justify-center rounded-full border-2 border-white bg-gray-300 text-xs font-medium text-gray-700',
            avatarSizes[size]
          )}
        >
          +{remainingCount}
        </div>
      )}
    </div>
  )
}

export { Avatar, AvatarGroup }
export type { AvatarProps, AvatarGroupProps }
