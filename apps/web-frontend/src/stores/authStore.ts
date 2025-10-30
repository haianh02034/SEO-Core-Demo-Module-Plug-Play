import { create } from 'zustand'
import { User, LoginRequest, LoginResponse, RegisterRequest } from '@/types/auth'
import { authService } from '@/services/auth.service'
import toast from 'react-hot-toast'
import api from '@/lib/api'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  isRefreshing: boolean

  login: (data: LoginRequest) => Promise<LoginResponse>
  register: (data: RegisterRequest) => Promise<void>
  logout: () => Promise<void>
  logoutAll: () => Promise<void>
  refreshToken: () => Promise<void>
  updateProfile: (data: Partial<User>) => Promise<void>
  setToken: (token: string) => void
  initializeAuth: () => Promise<void>
  verifyTwoFactor: (token: string, code: string) => Promise<LoginResponse>
}

/* -------------------- Helper functions -------------------- */

// Save user/token to sessionStorage
const saveToStorage = (data: any) => {
  try {
    if (data.token) sessionStorage.setItem('access_token', data.token)
    if (data.user) sessionStorage.setItem('user_data', JSON.stringify(data.user))
    console.log('💾 Auth data saved to storage:', { hasToken: !!data.token, hasUser: !!data.user })
  } catch (error) {
    console.error('❌ Failed to save auth data to storage:', error)
  }
}

// Load user/token from sessionStorage
const loadFromStorage = () => {
  try {
    const token = sessionStorage.getItem('access_token')
    const userStr = sessionStorage.getItem('user_data')
    const user = userStr ? JSON.parse(userStr) : null
    console.log('🔄 Auth data loaded from storage:', { hasToken: !!token, hasUser: !!user })
    return { token, user }
  } catch (error) {
    console.error('❌ Failed to load auth data from storage:', error)
    return { user: null, token: null }
  }
}

// Clear storage
const clearStorage = () => {
  try {
    sessionStorage.removeItem('access_token')
    sessionStorage.removeItem('user_data')
    console.log('🗑️ Auth data cleared from storage')
  } catch (error) {
    console.error('❌ Failed to clear auth data from storage:', error)
  }
}

/* -------------------- Axios interceptor -------------------- */

const authInterceptor = (instance: any, storeGet: () => any) => {
  instance.interceptors.response.use(
    (response: any) => response,
    async (error: any) => {
      const originalRequest = error.config
      const { refreshToken, user } = storeGet()

      // Handle 401 (unauthorized)
      if (error.response?.status === 401 && !originalRequest._isRetry && refreshToken && user) {
        originalRequest._isRetry = true

        try {
          console.log('🔄 Attempting to refresh token due to 401...')
          await storeGet().refreshToken()

          const newAccessToken = sessionStorage.getItem('access_token')
          if (newAccessToken) {
            originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`
            return instance(originalRequest)
          } else {
            console.error('❌ Failed to get new access token after refresh.')
            await storeGet().logout()
            return Promise.reject(new Error('Session expired. Please log in again.'))
          }
        } catch (refreshError) {
          console.error('❌ Token refresh failed:', refreshError)
          await storeGet().logout()
          return Promise.reject(refreshError)
        }
      }

      return Promise.reject(error)
    }
  )
}

/* -------------------- Zustand Store -------------------- */

const initialState = loadFromStorage()

export const useAuthStore = create<AuthState>((set, get) => ({
  ...initialState,
  isAuthenticated: !!(initialState.token && initialState.user),
  isLoading: false,
  isRefreshing: false,

  login: async (data: LoginRequest): Promise<LoginResponse> => {
    console.log('🔐 Auth login: Starting login process')
    set({ isLoading: true })
    try {
      const response = await authService.login(data)
      console.log('🔐 Auth login: Received response:', response)

      if (!response || !response.accessToken || !response.user) {
        throw new Error('Invalid login response')
      }

      const newState = {
        user: response.user,
        token: response.accessToken,
        isAuthenticated: true,
        isLoading: false
      }
      set(newState)

      saveToStorage({ user: response.user, token: response.accessToken })
      api.defaults.headers.common['Authorization'] = `Bearer ${response.accessToken}`

      console.log('✅ Auth login successful')
      return response
    } catch (error: any) {
      console.error('🔐 Auth login failed', error)
      set({ isLoading: false })
      throw error
    }
  },

  verifyTwoFactor: async (token: string, code: string): Promise<LoginResponse> => {
    set({ isLoading: true })
    try {
      const result = await authService.verifyTwoFactor(token, code)
      const newState = {
        user: result.user,
        token: result.accessToken,
        isAuthenticated: true,
      }
      set(newState)
      saveToStorage({ user: result.user, token: result.accessToken })
      set({ isLoading: false })
      return result
    } catch (error: any) {
      set({ isLoading: false })
      throw error
    }
  },

  register: async (data: RegisterRequest) => {
    try {
      await authService.register(data)
      toast.success('Registration successful! Please login.')
    } catch (error: any) {
      throw error
    }
  },

  logout: async () => {
    try {
      await authService.logout()
    } catch (_) {}
    set({ user: null, token: null, isAuthenticated: false })
    clearStorage()
    toast.success('Logged out successfully')
  },

  logoutAll: async () => {
    try {
      await authService.logoutAll()
    } catch (_) {}
    set({ user: null, token: null, isAuthenticated: false })
    clearStorage()
    toast.success('Logged out from all devices')
  },

  refreshToken: async () => {
    const { isRefreshing } = get()
    if (isRefreshing) {
      console.log('🔄 Refresh already in progress, skipping...')
      return
    }

    set({ isRefreshing: true })
    try {
      console.log('🔄 Starting token refresh...')
      const { accessToken } = await authService.refreshToken()

      if (!accessToken) throw new Error('No access token received from refresh')

      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`
      const userProfile = await authService.getProfile()

      set({
        token: accessToken,
        user: userProfile,
        isAuthenticated: true,
        isRefreshing: false
      })

      saveToStorage({ user: userProfile, token: accessToken })
      console.log('✅ Token refresh successful')
    } catch (error) {
      console.error('❌ Token refresh failed:', error)
      set({ user: null, token: null, isAuthenticated: false, isRefreshing: false })
      clearStorage()
      throw error
    }
  },

  updateProfile: async (data: Partial<User>) => {
    try {
      const updatedUser = await authService.updateProfile(data)
      set({ user: updatedUser })
      saveToStorage({ user: updatedUser, token: get().token })
      toast.success('Profile updated successfully')
    } catch (error: any) {
      throw error
    }
  },

  setToken: (token: string) => {
    set({ token })
    saveToStorage({ user: get().user, token })
  },

  initializeAuth: async () => {
    set({ isLoading: true })
    console.log('🔄 Initializing auth...')

    try {
      const storedData = loadFromStorage()

      if (storedData.token && storedData.user) {
        console.log('🔄 Found stored auth data, validating...')
        try {
          const userProfile = await authService.getProfile()
          set({
            user: userProfile,
            token: storedData.token,
            isAuthenticated: true,
            isLoading: false
          })
          console.log('✅ Auth initialized with stored data')
          return
        } catch {
          console.log('⚠️ Stored token invalid, clearing data')
          clearStorage()
        }
      } else {
        console.log('ℹ️ No stored auth data found')
      }

      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false
      })
    } catch (error) {
      console.error('❌ Auth initialization failed:', error)
      clearStorage()
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false
      })
    }
  },
}))

/* -------------------- Apply interceptor AFTER store is created -------------------- */
authInterceptor(api, useAuthStore.getState)
