import { Navigate, Outlet } from 'react-router';

import { useAuth } from '@/features/auth/auth-context';
import { SocketProvider } from '@/features/realtime/socket-provider';

export const ProtectedLayout = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <SocketProvider>
      <Outlet />
    </SocketProvider>
  );
};
