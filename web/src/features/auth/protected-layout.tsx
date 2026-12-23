import { Navigate, Outlet } from 'react-router';

import { useAuth } from '@/features/auth/auth-context';

export const ProtectedLayout = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
