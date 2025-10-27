import React from 'react'
import { useNavigate } from 'react-router-dom'
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm'

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate()

  const handleBackToLogin = () => {
    navigate('/login')
  }

  const handleForgotPasswordSuccess = () => {
    // When forgotten password is submitted, show instructions to check email
    // User will manually navigate to reset-password page from email link
    // This is handled by the success screen in ForgotPasswordForm
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <ForgotPasswordForm
        onBack={handleBackToLogin}
        onSuccess={handleForgotPasswordSuccess}
      />
    </div>
  )
}

export { ForgotPasswordPage }
