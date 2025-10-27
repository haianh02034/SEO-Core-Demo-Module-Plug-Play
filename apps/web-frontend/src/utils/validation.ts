import { z } from 'zod'
import { VALIDATION } from '@/constants'

// Custom validation schemas
export const authSchemas = {
  login: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
    remember_me: z.boolean().optional(),
  }),

  register: z.object({
    email: z.string().email('Invalid email address'),
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(20, 'Username cannot exceed 20 characters')
      .regex(
        VALIDATION.USERNAME,
        'Username can only contain letters, numbers, underscores, and hyphens'
      ),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        VALIDATION.PASSWORD,
        'Password must contain uppercase, lowercase, number, and special character'
      ),
    first_name: z.string().min(1, 'First name is required'),
    last_name: z.string().min(1, 'Last name is required'),
  }),

  forgotPassword: z.object({
    email: z.string().email('Invalid email address'),
  }),

  resetPassword: z
    .object({
      email: z.string().email('Invalid email address'),
      code: z.string().length(6, 'Code must be 6 digits'),
      password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(
          VALIDATION.PASSWORD,
          'Password must contain uppercase, lowercase, number, and special character'
        ),
      confirm_password: z.string(),
    })
    .refine((data) => data.password === data.confirm_password, {
      message: "Passwords don't match",
      path: ['confirm_password'],
    }),

  updateProfile: z.object({
    first_name: z.string().min(1, 'First name is required'),
    last_name: z.string().min(1, 'Last name is required'),
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(20, 'Username cannot exceed 20 characters')
      .regex(
        VALIDATION.USERNAME,
        'Username can only contain letters, numbers, underscores, and hyphens'
      ),
    bio: z.string().max(500, 'Bio cannot exceed 500 characters').optional(),
  }),
}

// Password strength checker
export const checkPasswordStrength = (
  password: string
): {
  score: number
  level: 'weak' | 'fair' | 'good' | 'strong'
  suggestions: string[]
} => {
  const suggestions: string[] = []
  let score = 0

  // Length check
  if (password.length >= 8) {
    score += 1
  } else {
    suggestions.push('Use at least 8 characters')
  }

  // Lowercase check
  if (/[a-z]/.test(password)) {
    score += 1
  } else {
    suggestions.push('Include lowercase letters')
  }

  // Uppercase check
  if (/[A-Z]/.test(password)) {
    score += 1
  } else {
    suggestions.push('Include uppercase letters')
  }

  // Number check
  if (/\d/.test(password)) {
    score += 1
  } else {
    suggestions.push('Include at least one number')
  }

  // Special character check
  if (/[@$!%*?&]/.test(password)) {
    score += 1
  } else {
    suggestions.push('Include special characters (@$!%*?&)')
  }

  // Length bonus
  if (password.length >= 12) {
    score += 1
  }

  // Determine level
  let level: 'weak' | 'fair' | 'good' | 'strong'
  if (score <= 2) {
    level = 'weak'
  } else if (score <= 4) {
    level = 'fair'
  } else if (score <= 5) {
    level = 'good'
  } else {
    level = 'strong'
  }

  return { score, level, suggestions }
}

// Input sanitization
export const sanitizeInput = (input: string): string => {
  return input.trim().replace(/[<>]/g, '')
}

// Email validation helper
export const isValidEmail = (email: string): boolean => {
  return VALIDATION.EMAIL.test(email)
}

// Username validation helper
export const isValidUsername = (username: string): boolean => {
  return VALIDATION.USERNAME.test(username)
}

// Password validation helper
export const isValidPassword = (password: string): boolean => {
  return VALIDATION.PASSWORD.test(password)
}

// Form validation helpers
export const getFieldError = (errors: any, field: string): string | undefined => {
  return errors?.[field]?.message
}

export const isFieldInvalid = (errors: any, field: string, touchedFields: any): boolean => {
  return !!(errors?.[field] && touchedFields?.[field])
}
