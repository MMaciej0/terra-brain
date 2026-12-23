import { createContext, use } from 'react';
import type { MeResponse } from '@terra-brain/contracts';

type AuthContextValue = {
  user: MeResponse | null;
  isLoading: boolean;
  setUser: (user: MeResponse | null) => void;
  signOut: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = () => {
  const context = use(AuthContext);

  if (context === null) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
};
