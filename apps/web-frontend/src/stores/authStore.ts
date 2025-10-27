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

// Cookie keys
// Helper functions for Storage - Using sessionStorage for access token
const saveToStorage = (data: any) => {
  try {
    // Only store access token in sessionStorage
    if (data.token) {
      sessionStorage.setItem('access_token', data.token);
    }
    // Store user data separately
    if (data.user) {
      sessionStorage.setItem('user_data', JSON.stringify(data.user));
    }
    console.log('💾 Auth data saved to storage:', { hasToken: !!data.token, hasUser: !!data.user });
  } catch (error) {
    console.error('❌ Failed to save auth data to storage:', error);
  }
};

const loadFromStorage = () => {
  try {
    const token = sessionStorage.getItem('access_token');
    const userStr = sessionStorage.getItem('user_data');
    const user = userStr ? JSON.parse(userStr) : null;
    
    console.log('🔄 Auth data loaded from storage:', { hasToken: !!token, hasUser: !!user });
    return { token, user };
  } catch (error) {
    console.error('❌ Failed to load auth data from storage:', error);
  }
  return { user: null, token: null };
};

const clearStorage = () => {
  try {
    sessionStorage.removeItem('access_token');
    sessionStorage.removeItem('user_data');
    console.log('🗑️ Auth data cleared from storage');
  } catch (error) {
    console.error('❌ Failed to clear auth data from storage:', error);
  }
};

export const useAuthStore = create<AuthState>((set, get) => {
  // Load initial state from localStorage
  const initialState = loadFromStorage()

  return {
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

        console.log('🔐 Auth login: Login successful, setting auth state')
        
        // Set the authentication state
        const newState = {
          user: response.user,
          token: response.accessToken,
          isAuthenticated: true,
          isLoading: false
        }
        set(newState)

        // Save to sessionStorage
        saveToStorage({ 
          user: response.user,
          token: response.accessToken 
        })

        // Set Authorization header
        api.defaults.headers.common['Authorization'] = `Bearer ${response.accessToken}`;

        console.log('🔐 Auth login: Auth state saved successfully')
        return response
      } catch (error: any) {
        console.error('🔐 Auth login: Login failed', error)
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
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        })
        clearStorage()
        toast.success('Logged out successfully')
      } catch (error) {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        })
        clearStorage()
      }
    },

    logoutAll: async () => {
      try {
        await authService.logoutAll()
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        })
        clearStorage()
        toast.success('Logged out from all devices')
      } catch (error: any) {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        })
        clearStorage()
      }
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
        // Try to get a new access token using the httpOnly refresh token cookie
        const { accessToken } = await authService.refreshToken()
        
        if (!accessToken) {
          throw new Error('No access token received from refresh')
        }

        // Set the Authorization header with the new token
        api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
        
        // Get the current user profile to verify the new token
        const userProfile = await authService.getProfile()

        // Update the store with new token and user data
        set({
          token: accessToken,
          user: userProfile,
          isAuthenticated: true,
          isRefreshing: false
        })

        // Update the persisted state
        saveToStorage({
          user: userProfile,
          token: accessToken
        })

        console.log('✅ Token refresh successful')
      } catch (error) {
        console.error('❌ Token refresh failed')
        
        // Clear everything on refresh failure
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isRefreshing: false,
        })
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
            // Check for stored data first
            const storedData = loadFromStorage()
            
            if (storedData.token && storedData.user) {
              console.log('🔄 Found stored auth data, validating...')
              
              try {
                // Validate stored token by getting profile
                const userProfile = await authService.getProfile()
                
                set({
                  user: userProfile,
                  token: storedData.token,
                  isAuthenticated: true,
                  isLoading: false
                })
                
                console.log('✅ Auth initialized with stored data')
                return
              } catch (error) {
                console.log('⚠️ Stored token invalid, clearing data')
                clearStorage()
              }
            } else {
              console.log('ℹ️ No stored auth data found')
            }

            // If we get here, we have no valid auth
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
  }
})
