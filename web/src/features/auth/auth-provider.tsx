import { useEffect, useState, type ReactNode } from 'react';
import { meResponseSchema, type MeResponse } from '@terra-brain/contracts';

import { AuthContext } from '@/features/auth/auth-context';
import { apiFetch } from '@/lib/apiFetch';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<MeResponse | null>(null);
  // true from the start: the first render happens before the /me check runs.
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMe = async () => {
      try {
        const me = await apiFetch('/auth/me', meResponseSchema);
        setUser(me);
      } catch {
        // TODO: any failure counts as signed out for now. Show a "can't reach the server"
        // screen with Retry for NetworkError and 5xx, and keep the login page for 401.
      } finally {
        setIsLoading(false);
      }
    };

    fetchMe();
  }, []);

  return (
    <AuthContext value={{ user, setUser, isLoading }}>{children}</AuthContext>
  );
};
