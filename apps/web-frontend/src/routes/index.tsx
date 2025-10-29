import { createBrowserRouter } from 'react-router-dom';
import App from '../App';
import { LoginForm } from '@/components/auth/LoginForm';
import { ROUTES } from '@/constants';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: ROUTES.LOGIN,
    element: <LoginForm />,
  },
  {
    path: ROUTES.DASHBOARD,
    element: (
      <ProtectedRoute>
        <App />
      </ProtectedRoute>
    ),
  },
]);
