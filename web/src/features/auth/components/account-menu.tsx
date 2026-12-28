import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { MeResponse } from '@terra-brain/contracts';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/features/auth/auth-context';
import { languages } from '@/lib/i18n';

// "Anna Nowak" → "AN", "Anna" → "A", no name → the email's first letter.
const initials = (user: MeResponse) =>
  (user.name ?? user.email)
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

export function AccountMenu() {
  const { t, i18n } = useTranslation(['auth', 'common']);
  const { user, signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  // ProtectedLayout renders the dashboard only with a user.
  if (!user) return null;

  const handleSignOut = async () => {
    setIsSigningOut(true);
    await signOut();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t('accountMenu.open')}
        className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-accent text-[15px] font-bold text-primary transition-colors outline-none hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/40 data-[state=open]:bg-secondary"
      >
        {initials(user)}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-64">
        <div className="flex flex-col px-3 pt-2 pb-2.5">
          {user.name && (
            <span className="truncate font-semibold">{user.name}</span>
          )}
          <span className="truncate text-sm text-muted-foreground">
            {user.email}
          </span>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuLabel>{t('common:language.label')}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={i18n.resolvedLanguage}
          onValueChange={(language) => i18n.changeLanguage(language)}
        >
          {languages.map((language) => (
            <DropdownMenuRadioItem
              key={language}
              value={language}
              lang={language}
              // Stays open: the menu itself switching language shows it worked.
              onSelect={(event) => event.preventDefault()}
            >
              {t(`common:language.${language}`)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem disabled={isSigningOut} onSelect={handleSignOut}>
          <LogOut />
          {t('signOut')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
