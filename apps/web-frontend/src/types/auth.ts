export interface User {
  id: string
  email: string
  phone: string | null
  username: string
  first_name: string
  last_name: string
  full_name: string | null
  avatar_url: string | null
  status: string
  bio: string | null
  language: string
  timezone: string
  is_active: boolean
  is_admin: boolean
  two_factor_enabled: boolean
  last_seen_at: string
  created_at: string
  updated_at: string
}

export interface LoginRequest {
  email: string
  password: string
  remember_me?: boolean
  twoFactorCode?: string // Add twoFactorCode here
}

export interface LoginResponse {
  user: User
  accessToken: string
  refreshToken: string
  requiresTwoFactor?: boolean
  twoFactorToken?: string
}

export interface RegisterRequest {
  email: string
  username: string
  password: string
  first_name: string
  last_name: string
}

export interface Session {
  id: string
  user_agent: string
  ip_address: string
  last_activity: string
  is_current: boolean
}

export interface TwoFactorSetup {
  qrCodeUrl: string
  secret: string
  backupCodes: string[]
}
