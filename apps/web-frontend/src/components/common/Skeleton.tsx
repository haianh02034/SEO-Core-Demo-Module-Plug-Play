import React from 'react'
import { clsx } from 'clsx'

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'rectangular' | 'circular'
  width?: string | number
  height?: string | number
  count?: number
  animation?: 'pulse' | 'wave' | false
}

const skeletonVariants = {
  text: 'rounded',
  rectangular: 'rounded-md',
  circular: 'rounded-full',
}

const skeletonAnimations = {
  pulse: 'animate-pulse',
  wave: 'animate-pulse', // Tailwind CSS doesn't have wave animation by default
}

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  (
    { className, variant = 'text', width, height, count = 1, animation = 'pulse', ...props },
    ref
  ) => {
    const skeletons = Array.from({ length: count }, (_, index) => (
      <div
        key={index}
        ref={index === 0 ? ref : undefined} // Only attach ref to first skeleton
        className={clsx(
          'bg-gray-200',
          variant !== 'circular' && 'w-full',
          skeletonVariants[variant],
          animation && skeletonAnimations[animation],
          className
        )}
        style={{
          width: typeof width === 'number' ? `${width}px` : width,
          height: typeof height === 'number' ? `${height}px` : height,
        }}
        {...props}
      />
    ))

    return count === 1 ? skeletons[0] : <div className="space-y-2">{skeletons}</div>
  }
)

Skeleton.displayName = 'Skeleton'

// Text skeleton presets
interface TextSkeletonProps extends Omit<SkeletonProps, 'variant' | 'count'> {
  lines?: number
  lineHeight?: 'sm' | 'md' | 'lg'
}

const TextSkeleton: React.FC<TextSkeletonProps> = ({
  lines = 1,
  lineHeight = 'md',
  width,
  height,
  ...props
}) => {
  const lineHeights = {
    sm: 'h-4',
    md: 'h-5',
    lg: 'h-6',
  }

  if (lines === 1) {
    return (
      <Skeleton
        variant="text"
        width={width}
        height={height || undefined}
        className={lineHeights[lineHeight]}
        {...props}
      />
    )
  }

  return (
    <div className="space-y-2">
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          variant="text"
          width={index === lines - 1 && width === 'random' ? '60%' : width}
          className={lineHeights[lineHeight]}
          {...props}
        />
      ))}
    </div>
  )
}

// Avatar skeleton
interface AvatarSkeletonProps extends Omit<SkeletonProps, 'variant'> {
  size?: 'sm' | 'md' | 'lg'
}

const AvatarSkeleton: React.FC<AvatarSkeletonProps> = ({ size = 'md', ...props }) => {
  const sizes = {
    sm: { width: 32, height: 32 },
    md: { width: 40, height: 40 },
    lg: { width: 48, height: 48 },
  }

  return (
    <Skeleton variant="circular" width={sizes[size].width} height={sizes[size].height} {...props} />
  )
}

// Card skeleton
interface CardSkeletonProps extends Omit<SkeletonProps, 'variant'> {
  showHeader?: boolean
  showAvatar?: boolean
  contentLines?: number
  showFooter?: boolean
}

const CardSkeleton: React.FC<CardSkeletonProps> = ({
  showHeader = true,
  showAvatar = false,
  contentLines = 3,
  showFooter = false,
  className,
  ...props
}) => {
  return (
    <div className={clsx('space-y-4 rounded-lg border border-gray-200 p-4', className)}>
      {showHeader && (
        <div className="flex items-center space-x-3">
          {showAvatar && <AvatarSkeleton size="sm" />}
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" width="60%" height={16} />
            <Skeleton variant="text" width="40%" height={12} />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <TextSkeleton lines={contentLines} width="random" />
      </div>

      {showFooter && (
        <div className="flex items-center justify-between">
          <Skeleton variant="text" width={60} height={12} />
          <Skeleton variant="rectangular" width={80} height={24} />
        </div>
      )}
    </div>
  )
}

// Table skeleton
interface TableSkeletonProps extends Omit<SkeletonProps, 'variant'> {
  rows?: number
  columns?: number
}

const TableSkeleton: React.FC<TableSkeletonProps> = ({
  rows = 5,
  columns = 4,
  className,
  ...props
}) => {
  return (
    <div className={className}>
      {/* Table header */}
      <div className="mb-4 flex space-x-4">
        {Array.from({ length: columns }, (_, index) => (
          <Skeleton key={index} variant="text" width="100%" height={16} {...props} />
        ))}
      </div>

      {/* Table rows */}
      <div className="space-y-2">
        {Array.from({ length: rows }, (_, rowIndex) => (
          <div key={rowIndex} className="flex space-x-4">
            {Array.from({ length: columns }, (_, colIndex) => (
              <Skeleton key={colIndex} variant="text" width="100%" height={14} {...props} />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export { Skeleton, TextSkeleton, AvatarSkeleton, CardSkeleton, TableSkeleton }
export type {
  SkeletonProps,
  TextSkeletonProps,
  AvatarSkeletonProps,
  CardSkeletonProps,
  TableSkeletonProps,
}
