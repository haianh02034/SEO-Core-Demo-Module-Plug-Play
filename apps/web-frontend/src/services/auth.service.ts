import api from '@/lib/api'
import {
  User,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  Session,
  TwoFactorSetup
} from '@/types/auth'

export const authService = {
  // Authentication
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post('/auth/login', data, {
      withCredentials: true, // Ensure cookies are sent/received
    })
    // After login, set the Authorization header for subsequent requests
    if (response.data.accessToken) {
      api.defaults.headers.common['Authorization'] = `Bearer ${response.data.accessToken}`;
    }
    return response.data
  },

  register: async (data: RegisterRequest): Promise<{ user: User; message: string }> => {
    const response = await api.post('/auth/register', data, {
      withCredentials: true,
    })
    return response.data
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout', {}, {
      withCredentials: true,
    })
  },

  logoutAll: async (): Promise<void> => {
    await api.post('/auth/logout-all', {}, {
      withCredentials: true,
    })
  },

  refreshToken: async (): Promise<{ accessToken: string }> => {
    // Refresh token is automatically sent via httpOnly cookie
    const response = await api.post('/auth/refresh', {}, {
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
      },
    })
    // After refresh, update the Authorization header
    if (response.data.accessToken) {
      api.defaults.headers.common['Authorization'] = `Bearer ${response.data.accessToken}`;
    }
    return response.data
  },

  // Profile
  getProfile: async (): Promise<User> => {
    const response = await api.get('/auth/me')
    return response.data
  },

  getUserProfile: async (): Promise<User> => {
    const response = await api.get('/auth/profile')
    return response.data
  },

  updateProfile: async (data: Partial<User>): Promise<User> => {
    const response = await api.patch('/auth/profile', data)
    return response.data
  },

  // Sessions
  getSessions: async (): Promise<Session[]> => {
    const response = await api.get('/auth/sessions')
    return response.data
  },

  verifyTwoFactor: async (token: string, code: string): Promise<LoginResponse> => {
    const response = await api.post('/auth/2fa/verify', { token, code });
    return response.data;
  },

  // Two-Factor Authentication
  generate2FA: async (): Promise<TwoFactorSetup> => {
    const response = await api.post('/auth/2fa/generate')
    return response.data
  },

  enable2FA: async (secret: string, token: string): Promise<{ message: string }> => {
    const response = await api.post('/auth/2fa/enable', { secret, token })
    return response.data
  },

  disable2FA: async (password: string): Promise<{ message: string }> => {
    const response = await api.post('/auth/2fa/disable', { password })
    return response.data
  },

  forgotPassword: async (email: string): Promise<{ message: string }> => {
    const response = await api.post('/auth/forgot-password', { email })
    return response.data
  },

  resetPassword: async (data: { email: string; code: string; password: string }): Promise<{ message: string }> => {
    const response = await api.post('/auth/reset-password', {
      email: data.email,
      code: data.code,
      newPassword: data.password,
    })
    return response.data
  },
}
