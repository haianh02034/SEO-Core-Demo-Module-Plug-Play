import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardContent } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Badge } from '@/components/common/Badge'
import { EmptyState } from '@/components/common/EmptyState'
import { CardSkeleton } from '@/components/common/Skeleton'
import { formatSessionId, formatLastSeen } from '@/utils/format'
import { Session } from '@/types/auth'
import { Monitor, Smartphone, Computer, Globe, Trash2, Shield } from 'lucide-react'
import toast from 'react-hot-toast'

// Mock data for sessions - in real app this would come from API
const mockSessions: Session[] = [
  {
    id: 'sess_123456',
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    ip_address: '192.168.1.100',
    last_activity: new Date().toISOString(),
    is_current: true,
  },
  {
    id: 'sess_123457',
    user_agent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)',
    ip_address: '192.168.1.101',
    last_activity: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    is_current: false,
  },
  {
    id: 'sess_123458',
    user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    ip_address: '192.168.1.102',
    last_activity: new Date(Date.now() - 604800000).toISOString(), // 1 week ago
    is_current: false,
  },
]

const SessionsPage: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Simulate API call
    const fetchSessions = async () => {
      try {
        await new Promise((resolve) => setTimeout(resolve, 1000))
        setSessions(mockSessions)
      } catch (error) {
        toast.error('Failed to load sessions')
      } finally {
        setIsLoading(false)
      }
    }

    fetchSessions()
  }, [])

  const handleTerminateSession = async (sessionId: string) => {
    try {
      // TODO: Implement terminate session API call
      setSessions((prev) => prev.filter((session) => session.id !== sessionId))
      toast.success('Session terminated')
    } catch (error) {
      toast.error('Failed to terminate session')
    }
  }

  const handleTerminateAllOtherSessions = async () => {
    try {
      // TODO: Implement terminate all sessions API call
      setSessions((prev) => prev.filter((session) => session.is_current))
      toast.success('All other sessions terminated')
    } catch (error) {
      toast.error('Failed to terminate sessions')
    }
  }

  const getDeviceIcon = (userAgent: string) => {
    if (userAgent.includes('iPhone') || userAgent.includes('Android')) {
      return <Smartphone size={20} />
    } else if (userAgent.includes('Macintosh') || userAgent.includes('Windows')) {
      return <Computer size={20} />
    } else {
      return <Monitor size={20} />
    }
  }

  const getDeviceName = (userAgent: string) => {
    if (userAgent.includes('iPhone')) {
      return 'iPhone'
    } else if (userAgent.includes('iPad')) {
      return 'iPad'
    } else if (userAgent.includes('Android')) {
      return 'Android Device'
    } else if (userAgent.includes('Macintosh')) {
      return 'Mac'
    } else if (userAgent.includes('Windows')) {
      return 'Windows PC'
    } else {
      return 'Unknown Device'
    }
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Sessions</h1>
        <div className="grid gap-4">
          {[...Array(3)].map((_, index) => (
            <CardSkeleton key={index} showHeader showAvatar contentLines={2} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Active Sessions</h1>
          <p className="mt-1 text-gray-600">Manage your active sessions across devices</p>
        </div>

        {sessions.filter((session) => !session.is_current).length > 0 && (
          <Button variant="outline" onClick={handleTerminateAllOtherSessions}>
            <Shield size={16} className="mr-2" />
            Terminate All Others
          </Button>
        )}
      </div>

      {sessions.length === 0 ? (
        <EmptyState
          title="No active sessions"
          description="You don't have any active sessions at the moment."
          icon={<Monitor className="h-8 w-8 text-gray-400" />}
        />
      ) : (
        <div className="grid gap-4">
          {sessions.map((session) => (
            <Card key={session.id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">{getDeviceIcon(session.user_agent)}</div>

                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="text-sm font-medium text-gray-900">
                          {getDeviceName(session.user_agent)}
                        </h3>
                        {session.is_current && (
                          <Badge variant="success" size="sm">
                            Current Session
                          </Badge>
                        )}
                      </div>

                      <div className="mt-1 flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Globe size={14} />
                          <span>{session.ip_address}</span>
                        </div>
                        <span>•</span>
                        <span>Last active {formatLastSeen(session.last_activity)}</span>
                        <span>•</span>
                        <span>ID: {formatSessionId(session.id)}</span>
                      </div>
                    </div>
                  </div>

                  {!session.is_current && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleTerminateSession(session.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 size={14} className="mr-2" />
                      Terminate
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-8 rounded-lg bg-blue-50 p-4">
        <div className="flex">
          <Shield className="mt-0.5 h-5 w-5 text-blue-400" />
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">Security Information</h3>
            <div className="mt-1 text-sm text-blue-700">
              <p>
                Terminating sessions will sign out the associated device. If you suspect
                unauthorized access, terminate all other sessions immediately.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export { SessionsPage }
