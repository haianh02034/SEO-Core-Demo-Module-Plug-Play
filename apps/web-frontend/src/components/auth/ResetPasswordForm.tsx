import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { clsx } from 'clsx'
import { Lock, ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { authSchemas } from '@/utils/validation'
import { ROUTES } from '@/constants'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import { PasswordStrengthIndicator } from '@/components/auth/PasswordStrengthIndicator'
import toast from 'react-hot-toast'
import { authService } from '@/services/auth.service'

interface ResetPasswordFormProps {
  className?: string
}

const ResetPasswordForm: React.FC<ResetPasswordFormProps> = ({ className }) => {
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [storedEmail, setStoredEmail] = useState<string>('')
  const navigate = useNavigate()

  // Check if user came from forgot-password flow
  useEffect(() => {
    const email = sessionStorage.getItem('resetPasswordEmail')
    if (!email) {
      // If no email in session, user didn't go through forgot-password, redirect to start
      toast.error('Please start the password reset process first.')
      navigate('/login')
      return
    }
    setStoredEmail(email)
  }, [navigate])

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(authSchemas.resetPassword),
    defaultValues: {
      email: storedEmail,
      code: '',
      password: '',
      confirm_password: '',
    },
  })

  const password = watch('password')

  const onSubmit = async (data: {
    email: string
    code: string
    password: string
    confirm_password: string
  }) => {
    console.log('🔐 ResetPasswordForm: onSubmit called with data:', {
      email: storedEmail || data.email,
      code: data.code,
      passwordLength: data.password.length,
      hasStoredEmail: !!storedEmail,
    })

    setIsLoading(true)
    try {
      const resetData = {
        email: storedEmail || data.email,
        code: data.code,
        password: data.password,
      }

      console.log('🔐 ResetPasswordForm: Making API call to reset password with:', {
        email: resetData.email,
        code: resetData.code,
        passwordLength: resetData.password.length,
      })

      console.log('🔐 ResetPasswordForm: Axios config - withCredentials should be true')
      console.log('🔐 ResetPasswordForm: Request headers should include auth token if present')

      const response = await authService.resetPassword(resetData)

      console.log('🔐 ResetPasswordForm: API call successful!')
      console.log('🔐 ResetPasswordForm: Raw response:', response)

      if (response?.message) {
        console.log('🔐 ResetPasswordForm: Success message:', response.message)
      }

      setIsSuccess(true)
      toast.success('Password reset successfully! You can now login with your new password.')

      // Store success status for all pages to know about successful password reset
      localStorage.setItem(
        'passwordResetSuccess',
        JSON.stringify({
          success: true,
          timestamp: Date.now(),
          email: storedEmail || data.email,
        })
      )

      // Clear the stored email after successful reset
      sessionStorage.removeItem('resetPasswordEmail')

      // Redirect to chat after success
      setTimeout(() => {
        navigate(ROUTES.DASHBOARD)
      }, 3000)
    } catch (error: any) {
      console.error('🔐 ResetPasswordForm: Reset password error caught:', error)

      if (error.response) {
        console.error('🔐 ResetPasswordForm: Error response data:', error.response.data)
        console.error('🔐 ResetPasswordForm: Error response status:', error.response.status)
        console.error('🔐 ResetPasswordForm: Error response headers:', error.response.headers)
      } else if (error.request) {
        console.error('🔐 ResetPasswordForm: No response received, request object:', error.request)
      } else {
        console.error('🔐 ResetPasswordForm: Error setting up request:', error.message)
      }

      toast.error(error.message || 'Failed to reset password. Please check your email and code.')
    } finally {
      setIsLoading(false)
    }
  }

  if (isSuccess) {
    return (
      <Card className={clsx('w-full max-w-md', className)}>
        <CardHeader>
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <Lock className="h-6 w-6 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Password reset successfully!</h2>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-center text-gray-600">
            Your password has been reset. You will be redirected to the chat page in a few seconds.
          </p>
          <Button onClick={() => navigate(ROUTES.DASHBOARD)} className="w-full">
            Go to Dashboard
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={clsx('w-full max-w-md', className)}>
      <CardHeader>
        <div className="text-center">
          <button
            onClick={() => navigate('/login')}
            className="absolute left-4 top-4 text-gray-400 hover:text-gray-600"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            <Lock className="h-6 w-6 text-blue-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Reset your password</h2>
          <p className="text-sm text-gray-600">
            Enter the code from your email and set a new password.
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {storedEmail && (
            <div className="mb-4 rounded-lg bg-blue-50 p-3">
              <p className="text-sm text-blue-800">
                <span className="font-medium">Resetting password for:</span>
                <br />
                {storedEmail}
              </p>
            </div>
          )}

          {!storedEmail && (
            <div>
              <label htmlFor="reset-email" className="block text-sm font-medium text-gray-700">
                Email address
              </label>
              <Input
                id="reset-email"
                type="email"
                placeholder="Enter your email"
                {...register('email')}
                error={errors.email?.message}
                className="mt-1"
              />
            </div>
          )}

          <div>
            <label htmlFor="reset-code" className="block text-sm font-medium text-gray-700">
              Reset code
            </label>
            <Input
              id="reset-code"
              type="text"
              placeholder="Enter 6-digit code"
              {...register('code')}
              error={errors.code?.message}
              className="mt-1"
              maxLength={6}
            />
          </div>

          <div>
            <label htmlFor="new-password" className="block text-sm font-medium text-gray-700">
              New password
            </label>
            <div className="relative mt-1">
              <Input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter new password"
                {...register('password')}
                error={errors.password?.message}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {password && <PasswordStrengthIndicator password={password} />}
          </div>

          <div>
            <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700">
              Confirm new password
            </label>
            <div className="relative mt-1">
              <Input
                id="confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm new password"
                {...register('confirm_password')}
                error={errors.confirm_password?.message}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Reset password
          </Button>

          <div className="text-center">
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigate('/login')}
              className="flex items-center gap-2"
            >
              <ArrowLeft size={16} />
              Back to login
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

export { ResetPasswordForm }
export type { ResetPasswordFormProps }
