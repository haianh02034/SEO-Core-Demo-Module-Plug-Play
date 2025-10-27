import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { clsx } from 'clsx'
import { Mail, ArrowLeft } from 'lucide-react'
import { authSchemas } from '@/utils/validation'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import toast from 'react-hot-toast'
import { authService } from '@/services/auth.service'

interface ForgotPasswordFormProps {
  onBack?: () => void
  onSuccess?: () => void
  className?: string
}

const ForgotPasswordForm: React.FC<ForgotPasswordFormProps> = ({
  onBack,
  onSuccess,
  className,
}) => {
  const [isLoading, setIsLoading] = React.useState(false)
  const [isSuccess, setIsSuccess] = React.useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm({
    resolver: zodResolver(authSchemas.forgotPassword),
    defaultValues: {
      email: '',
    },
  })

  const onSubmit = async (data: { email: string }) => {
    setIsLoading(true)
    try {
      await authService.forgotPassword(data.email)

      // Store the email in sessionStorage for the reset flow
      sessionStorage.setItem('resetPasswordEmail', data.email)

      setIsSuccess(true)
      toast.success('Password reset code sent to your email')

      // Auto redirect to reset password page after successful forgot password
      setTimeout(() => {
        window.location.href = '/reset-password'
      }, 2000)
    } catch (error: any) {
      toast.error(error.message || 'Failed to send reset instructions')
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
              <Mail className="h-6 w-6 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Check your email</h2>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <div className="bg-green-50 p-4 rounded-lg mb-4">
              <div className="text-green-800 text-sm">
                Password reset email has been sent to:
                <br />
                <span className="font-medium">{getValues('email')}</span>
              </div>
            </div>
            <p className="text-gray-600 text-sm mb-4">
              You will be automatically redirected to enter your reset code.
            </p>
          </div>
          <p className="text-center text-sm text-gray-500">
            Didn't receive the email? Check your spam folder or{' '}
            <button
              onClick={() => setIsSuccess(false)}
              className="text-blue-600 hover:text-blue-500"
            >
              try again
            </button>
          </p>
          {onBack && (
            <div className="flex justify-center">
              <Button variant="ghost" onClick={onBack} className="flex items-center gap-2">
                <ArrowLeft size={16} />
                Back to login
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={clsx('w-full max-w-md', className)}>
      <CardHeader>
        <div className="text-center">
          {onBack && (
            <button
              onClick={onBack}
              className="absolute left-4 top-4 text-gray-400 hover:text-gray-600"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            <Mail className="h-6 w-6 text-blue-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Reset your password</h2>
          <p className="text-sm text-gray-600">
            Enter your email address and we'll send you instructions to reset your password.
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="forgot-email" className="block text-sm font-medium text-gray-700">
              Email address
            </label>
            <Input
              id="forgot-email"
              type="email"
              placeholder="Enter your email"
              {...register('email')}
              error={errors.email?.message}
              className="mt-1"
            />
          </div>

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Send reset instructions
          </Button>

          {onBack && (
            <div className="text-center">
              <Button
                type="button"
                variant="ghost"
                onClick={onBack}
                className="flex items-center gap-2"
              >
                <ArrowLeft size={16} />
                Back to login
              </Button>
            </div>
          )}
        </form>
      </CardContent>
    </Card>
  )
}

export { ForgotPasswordForm }
export type { ForgotPasswordFormProps }
