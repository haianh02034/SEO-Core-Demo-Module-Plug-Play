import { FC, ReactNode, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'

interface ProtectedRouteProps {
  children: ReactNode
}

export const ProtectedRoute: FC<ProtectedRouteProps> = ({ children }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, isLoading } = useAuthStore()

  useEffect(() => {
    const token = sessionStorage.getItem('access_token')
    const userData = sessionStorage.getItem('user_data')

    if (!isLoading && !isAuthenticated && (!token || !userData)) {
      // Save the attempted URL for redirecting after login
      navigate('/login', {
        state: { from: location.pathname },
        replace: true,
      })
    }
  }, [isAuthenticated, isLoading, navigate, location])

  // Show loading state while checking authentication
  if (isLoading) {
    return <div>Loading...</div>
  }

  // Get token from sessionStorage
  const token = sessionStorage.getItem('access_token')
  const userData = sessionStorage.getItem('user_data')

  // Render children only if authenticated or has valid token
  return (isAuthenticated || (token && userData)) ? <>{children}</> : null
}
