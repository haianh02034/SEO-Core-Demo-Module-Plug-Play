import React from 'react'
import { clsx } from 'clsx'
import { FileX, MessageSquare, Users, Search } from 'lucide-react'

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  variant?: 'default' | 'compact' | 'minimal'
}

const emptyStateVariants = {
  default: 'min-h-[400px] flex flex-col items-center justify-center p-8',
  compact: 'min-h-[200px] flex flex-col items-center justify-center p-6',
  minimal: 'min-h-[120px] flex flex-col items-center justify-center p-4',
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ className, icon, title, description, action, variant = 'default', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={clsx('text-center', emptyStateVariants[variant], className)}
        {...props}
      >
        {icon && (
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
            {icon}
          </div>
        )}

        <h3 className="mb-2 text-lg font-semibold text-gray-900">{title}</h3>

        {description && <p className="mb-4 max-w-sm text-gray-500">{description}</p>}

        {action && <div>{action}</div>}
      </div>
    )
  }
)

EmptyState.displayName = 'EmptyState'

// Preset empty states for common scenarios
const ChatEmptyState = ({ action }: { action?: React.ReactNode }) => (
  <EmptyState
    icon={<MessageSquare className="h-8 w-8 text-gray-400" />}
    title="No messages yet"
    description="Start a conversation by sending your first message."
    action={action}
  />
)

const UsersEmptyState = ({ action }: { action?: React.ReactNode }) => (
  <EmptyState
    icon={<Users className="h-8 w-8 text-gray-400" />}
    title="No users found"
    description="There are no users to display at the moment."
    action={action}
  />
)

const SearchEmptyState = ({ query, action }: { query?: string; action?: React.ReactNode }) => (
  <EmptyState
    icon={<Search className="h-8 w-8 text-gray-400" />}
    title="No results found"
    description={
      query
        ? `No results found for "${query}". Try adjusting your search.`
        : 'No results match your current filters.'
    }
    action={action}
  />
)

const GenericEmptyState = ({
  icon = <FileX className="h-8 w-8 text-gray-400" />,
  title = 'Nothing here',
  description = 'No data available.',
  action,
}: Partial<EmptyStateProps>) => (
  <EmptyState icon={icon} title={title} description={description} action={action} />
)

export { EmptyState, ChatEmptyState, UsersEmptyState, SearchEmptyState, GenericEmptyState }
export type { EmptyStateProps }
