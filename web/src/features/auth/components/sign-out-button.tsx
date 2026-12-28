import { useState } from 'react';
import type * as React from 'react';
import { LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/auth-context';

export function SignOutButton(
  props: Omit<React.ComponentProps<typeof Button>, 'children' | 'onClick'>,
) {
  const { t } = useTranslation('auth');
  const { signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleClick = async () => {
    setIsSigningOut(true);
    await signOut();
  };

  return (
    <Button
      variant="outline"
      size="sm"
      {...props}
      disabled={isSigningOut || props.disabled}
      onClick={handleClick}
    >
      <LogOut />
      {t('signOut')}
    </Button>
  );
}
