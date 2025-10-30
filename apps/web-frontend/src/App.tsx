import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { usePasswordResetSuccess } from '@/hooks/usePasswordResetSuccess'
import { ROUTES } from '@/constants'
import { LoginForm } from '@/components/auth/LoginForm'
import { RegisterForm } from '@/components/auth/RegisterForm'
// import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm'
import { ForgotPasswordPage } from '@/components/pages/ForgotPasswordPage'
import { ResetPasswordPage } from '@/components/pages/ResetPasswordPage'
import { DashboardPage } from '@/components/pages/DashboardPage'
import { MainLayout } from '@/components/layout/MainLayout'

import { ProtectedRoute } from '@/components/auth/ProtectedRoute'

// Auth page wrapper
const AuthPage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-custom-light-blue via-custom-blue-green to-custom-dusty-white px-4 py-12">
      {children}
    </div>
  )
}

function App() {
  // Check and display password reset success notification on all pages
  usePasswordResetSuccess()

  return (
    <>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route
            path={ROUTES.LOGIN}
            element={
              <AuthPage>
                <LoginForm />
              </AuthPage>
            }
          />
          <Route
            path={ROUTES.REGISTER}
            element={
              <AuthPage>
                <RegisterForm />
              </AuthPage>
            }
          />
          <Route path={ROUTES.FORGOT_PASSWORD} element={<ForgotPasswordPage />} />
          <Route
            path={ROUTES.RESET_PASSWORD}
            element={
              <AuthPage>
                <ResetPasswordPage />
              </AuthPage>
            }
          />
          {/* Protected routes */}
          <Route
            path={ROUTES.DASHBOARD}
            element={
              <ProtectedRoute>
                <MainLayout>
                  <DashboardPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          {/* Default redirect */}
          <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
          <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
        </Routes>

        {/* Global Toaster */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
      </Router>
    </>
  )
}

export default App
