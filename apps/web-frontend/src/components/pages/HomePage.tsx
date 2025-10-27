import React from 'react'
import { useAuthStore } from '@/stores/authStore'
import { Card } from '@/components/common/Card'
import { Badge } from '@/components/common/Badge'

const HomePage: React.FC = () => {
  const { user } = useAuthStore()

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <svg
              className="h-6 w-6 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h2 className="mt-4 text-2xl font-bold text-gray-900">Đăng nhập thành công!</h2>
          <p className="mt-2 text-gray-600">
            Chào mừng bạn quay trở lại, {user?.first_name} {user?.last_name}
          </p>
          <div className="mt-4">
            <Badge variant="success" size="lg">
              Đã xác thực
            </Badge>
          </div>
        </div>
      </Card>
    </div>
  )
}

export { HomePage }
