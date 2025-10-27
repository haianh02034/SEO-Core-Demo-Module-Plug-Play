import React from 'react'
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm'

const ResetPasswordPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <ResetPasswordForm />
    </div>
  )
}

export { ResetPasswordPage }
