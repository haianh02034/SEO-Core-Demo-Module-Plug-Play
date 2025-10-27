import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/stores/authStore'
import toast from 'react-hot-toast'
import { apiConfig } from '@/config/api.config'

const api = axios.create({
  baseURL: apiConfig.baseURL,
  timeout: apiConfig.timeout,
  withCredentials: true, // Important for sending/receiving cookies
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Add token if available and not a refresh/login request
    if (!config.url?.includes('/auth/refresh') && !config.url?.includes('/auth/login')) {
      const token = useAuthStore.getState().token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    // Handle 401 errors
    if (error.response?.status === 401) {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

      // If the request is for refresh or login, or already retried, or if refresh is in progress,
      // then we cannot proceed with a refresh attempt here.
      // The authStore's initializeAuth or refreshToken method will handle the logout if refresh fails.
      if (originalRequest._retry ||
          originalRequest.url?.includes('/auth/refresh') ||
          originalRequest.url?.includes('/auth/login')) {
        // If the refresh token itself failed (401 on /auth/refresh),
        // the authStore's initializeAuth will catch the error from refreshToken() and log out.
        // If it's a retry of an already failed request, or a login/refresh request itself,
        // we don't want to trigger another refresh.
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      try {
        console.log('🔄 Attempting token refresh...');
        // Use the auth store's refreshToken method which has locking
        await useAuthStore.getState().refreshToken();

        // Get the new token
        const { token: accessToken } = useAuthStore.getState();

        if (accessToken && originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          console.log('✅ Token refresh successful, retrying original request...');
          return api(originalRequest); // Retry the original request with the new token
        } else {
          // If refresh succeeded but no token was returned, it's an error state
          throw new Error('No access token after refresh');
        }
      } catch (refreshError) {
        console.log('❌ Token refresh failed, logging out user.');
        // The authStore's refreshToken method already handles logout and clearing storage on failure.
        // We just need to reject the promise here to stop the original request.
        return Promise.reject(refreshError);
      }
    }

    // Handle other errors (non-401)
    if (error.response) {
      const message = (error.response.data as any)?.message || 'An error occurred';
      // Show toast for server errors (5xx) or bad requests (4xx, excluding 401 handled above)
      if (error.response.status >= 500 || (error.response.status >= 400 && error.response.status !== 401)) {
        toast.error(message);
      }
    } else if (error.request) {
      toast.error('Network error. Please check your connection.');
    } else {
      toast.error('An unexpected error occurred.');
    }

    return Promise.reject(error);
  }
);

export default api
