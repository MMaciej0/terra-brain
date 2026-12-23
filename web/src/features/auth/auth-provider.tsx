import { useEffect, useState, type ReactNode } from 'react';
import { meResponseSchema, type MeResponse } from '@terra-brain/contracts';

import { AuthContext } from '@/features/auth/auth-context';
import { apiFetch, apiSend } from '@/lib/apiFetch';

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

  const signOut = async () => {
    try {
      await apiSend('/auth/sign-out', { method: 'POST' });
    } catch {
      // Sign out on screen anyway: a 401 means the session had already expired. After a
      // network error the cookie may still be valid, so a reload can sign the user back in.
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext value={{ user, setUser, isLoading, signOut }}>
      {children}
    </AuthContext>
  );
};
