import React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, Link } from 'react-router-dom'
import { clsx } from 'clsx'
import { UserPlus, Mail, Lock, User, User as UserIcon } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { authSchemas } from '@/utils/validation'
import { ROUTES } from '@/constants'
import { Card, CardContent, CardHeader } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { PasswordStrengthIndicator } from './PasswordStrengthIndicator'
import toast from 'react-hot-toast'

interface RegisterFormProps {
  className?: string
  onSwitchToLogin?: () => void
}

type RegisterData = {
  email: string
  username: string
  first_name: string
  last_name: string
  password: string
}

const RegisterForm: React.FC<RegisterFormProps> = ({ className, onSwitchToLogin }) => {
  const navigate = useNavigate()
  const register = useAuthStore((state) => state.register)

  const [isLoading, setIsLoading] = React.useState(false)
  const [password, setPassword] = React.useState('')

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
    setError,
    watch,
  } = useForm<RegisterData>({
    resolver: zodResolver(authSchemas.register),
    defaultValues: {
      email: '',
      username: '',
      first_name: '',
      last_name: '',
      password: '',
    },
  })

  // Watch password field for strength indicator
  React.useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name === 'password') {
        setPassword(value.password || '')
      }
    })
    return () => subscription.unsubscribe()
  }, [watch])

  const onSubmit = async (data: RegisterData) => {
    setIsLoading(true)
    try {
      await register(data)
      // Registration will show success message and redirect to login
      // so we just navigate to login
      navigate(ROUTES.LOGIN)
    } catch (error: any) {
      if (error.message?.includes('Email already exists')) {
        setError('email', { message: 'Email is already registered' })
      } else if (error.message?.includes('Username already exists')) {
        setError('username', { message: 'Username is already taken' })
      } else {
        setError('root', {
          message: error.message || 'Registration failed',
        })
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className={clsx('w-full max-w-md', className)}>
      <CardHeader>
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <UserPlus className="h-6 w-6 text-green-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">Create account</h2>
          <p className="text-sm text-gray-600">Join us today and start chatting</p>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First name"
              placeholder="John"
              leftIcon={<UserIcon size={16} />}
              {...registerField('first_name')}
              error={errors.first_name?.message}
            />
            <Input
              label="Last name"
              placeholder="Doe"
              leftIcon={<UserIcon size={16} />}
              {...registerField('last_name')}
              error={errors.last_name?.message}
            />
          </div>

          <Input
            label="Username"
            placeholder="johndoe"
            leftIcon={<UserIcon size={16} />}
            {...registerField('username')}
            error={errors.username?.message}
            helperText="3-20 characters, letters, numbers, underscores, hyphens"
          />

          <Input
            label="Email"
            type="email"
            placeholder="john@example.com"
            leftIcon={<Mail size={16} />}
            {...registerField('email')}
            error={errors.email?.message}
          />

          <div className="space-y-2">
            <Input
              label="Password"
              type="password"
              placeholder="Create a strong password"
              leftIcon={<Lock size={16} />}
              showPasswordToggle
              {...registerField('password')}
              error={errors.password?.message}
            />
            {password && <PasswordStrengthIndicator password={password} showHints />}
          </div>

          {errors.root && (
            <div className="rounded-md bg-red-50 p-3">
              <p className="text-sm text-red-800">{errors.root.message}</p>
            </div>
          )}

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Create account
          </Button>

          <div className="text-center">
            <span className="text-sm text-gray-600">Already have an account? </span>
            <Link
              to={ROUTES.LOGIN}
              className="text-custom-light-blue hover:text-custom-blue-green text-sm"
            >
              Sign in
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

export { RegisterForm }
export type { RegisterFormProps }
