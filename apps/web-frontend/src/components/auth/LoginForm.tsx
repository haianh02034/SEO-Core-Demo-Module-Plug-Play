import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { LogIn, Mail, Lock, Shield } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { authSchemas } from '@/utils/validation'
import { ROUTES } from '@/constants'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import toast from 'react-hot-toast'

interface LoginFormProps {
  className?: string
  onSwitchToRegister?: () => void
}

type LoginData = {
  email: string
  password: string
  remember_me?: boolean
}

const LoginForm: React.FC<LoginFormProps> = ({ className, onSwitchToRegister }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useAuthStore((state) => state.login)
  const initializeAuth = useAuthStore((state) => state.initializeAuth)

  const [isLoading, setIsLoading] = React.useState(false)
  const [requiresTwoFactor, setRequiresTwoFactor] = React.useState(false)
  const [twoFactorToken, setTwoFactorToken] = React.useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    getValues, // Add getValues here
  } = useForm<LoginData>({
    resolver: zodResolver(authSchemas.login),
    defaultValues: {
      email: '',
      password: '',
      remember_me: false,
    },
  })

  const onSubmit = async (data: LoginData) => {
    setIsLoading(true)
    try {
      console.log('🔐 LoginForm: Initiating login')
      const response = await login({
        ...data,
        remember_me: data.remember_me || false,
      })

      console.log('🔐 LoginForm: Login successful', response)

      if (!response.accessToken || !response.user) {
        throw new Error('Invalid login response')
      }

      toast.success('Login successful!')
      
      // Navigate to home
      navigate(ROUTES.DASHBOARD, { replace: true })
      
    } catch (error: any) {
      console.error('🔐LoginForm: Login failed', error)
      if (error.message?.includes('Invalid credentials')) {
        setError('root', {
          message: 'Invalid email or password',
        })
      } else if (error.message?.includes('2FA')) {
        setError('root', {
          message: 'Two-factor authentication required',
        })
      } else {
        setError('root', {
          message: error.message || 'Login failed',
        })
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleTwoFactorSubmit = async (code: string) => {
    if (!twoFactorToken) return

    setIsLoading(true)
    try {
      const { email, password } = getValues() // Get email and password from form values
      await login({
        email,
        password,
        twoFactorCode: code,
      })
      // Navigation is handled by ProtectedRoute after auth state is updated
    } catch (error: any) {
      setError('root', {
        message: 'Invalid 2FA code',
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (requiresTwoFactor) {
    return (
      <TwoFactorVerificationForm
        onSubmit={handleTwoFactorSubmit}
        onBack={() => setRequiresTwoFactor(false)}
        isLoading={isLoading}
        error={errors.root?.message}
      />
    )
  }

  return (
    <Card className={clsx('w-full max-w-md', className)}>
      <CardHeader>
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
            <LogIn className="h-6 w-6 text-blue-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Welcome back</h2>
          <p className="text-sm text-gray-600">Sign in to your account</p>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Email"
            type="email"
            placeholder="Enter your email"
            leftIcon={<Mail size={16} />}
            {...register('email')}
            error={errors.email?.message}
          />

          <Input
            label="Password"
            type="password"
            placeholder="Enter your password"
            leftIcon={<Lock size={16} />}
            showPasswordToggle
            {...register('password')}
            error={errors.password?.message}
          />

          <div className="flex items-center justify-between">
            <label className="flex items-center text-sm">
              <input
                type="checkbox"
                className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500"
                {...register('remember_me')}
              />
              Remember me
            </label>

            <Link to={ROUTES.FORGOT_PASSWORD} className="text-sm text-blue-600 hover:text-blue-500">
              Forgot password?
            </Link>
          </div>

          {errors.root && (
            <div className="rounded-md bg-red-50 p-3">
              <p className="text-sm text-red-800">{errors.root.message}</p>
            </div>
          )}

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Sign in
          </Button>

          <div className="text-center">
            <span className="text-sm text-gray-600">Don't have an account? </span>
            <Link
              to={ROUTES.REGISTER}
              className="text-sm text-custom-light-blue hover:text-custom-blue-green"
            >
              Sign up
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

// Two-factor authentication component
interface TwoFactorVerificationFormProps {
  onSubmit: (code: string) => void
  onBack: () => void
  isLoading: boolean
  error?: string
}

const TwoFactorVerificationForm: React.FC<TwoFactorVerificationFormProps> = ({
  onSubmit,
  onBack,
  isLoading,
  error,
}) => {
  const [code, setCode] = React.useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(code)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '')
    setCode(value)
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-100">
            <Shield className="h-6 w-6 text-yellow-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Two-Factor Authentication</h2>
          <p className="text-sm text-gray-600">
            Enter the 6-digit code from your authenticator app
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="text"
            placeholder="000000"
            value={code}
            onChange={handleInputChange}
            maxLength={6}
            className="text-center text-2xl tracking-widest"
          />

          {error && (
            <div className="rounded-md bg-red-50 p-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            isLoading={isLoading}
            disabled={code.length !== 6}
          >
            Verify
          </Button>

          <Button type="button" variant="ghost" onClick={onBack} className="w-full">
            Back to login
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export { LoginForm }
export type { LoginFormProps }
