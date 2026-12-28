import { WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Container } from '@/components/container';
import { LanguageSwitch } from '@/components/language-switch';
import { Logo } from '@/components/logo';
import { Alert } from '@/components/ui/alert';
import { useAuth } from '@/features/auth/auth-context';
import { SignOutButton } from '@/features/auth/components/sign-out-button';
import { BoardCard } from '@/features/dashboard/components/board-card';
import { Greeting } from '@/features/dashboard/components/greeting';
import {
  LightCard,
  type LightLock,
} from '@/features/dashboard/components/light-card';
import { useTerrarium } from '@/features/dashboard/hooks/use-terrarium';

export function DashboardPage() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { connection, board, light, pending, commandError, switchLight } =
    useTerrarium();

  // 'unknown' locks too: right after a reconnect the board's status hasn't arrived yet.
  const lockedBy: LightLock | null =
    connection !== 'connected'
      ? 'connection'
      : board !== 'online'
        ? 'board'
        : null;

  return (
    <Container asChild>
      <main className="flex min-h-svh flex-col gap-4.5">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Logo className="size-10" />
            <span className="text-lg font-bold tracking-[-0.2px]">
              Terra Brain
            </span>
          </div>
          <SignOutButton />
        </header>

        <Greeting name={user?.name ?? null} />

        {connection === 'lost' && (
          <Alert variant="warning">
            <WifiOff />
            {t('connectionLost')}
          </Alert>
        )}

        {/* Read-only cards on the left, the light (an action) on the right from md up. */}
        <div className="grid items-start gap-4 md:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-4">
            <BoardCard status={board} />
          </div>
          <LightCard
            state={light}
            pending={pending}
            lockedBy={lockedBy}
            error={commandError}
            onSet={switchLight}
          />
        </div>

        <footer className="mt-auto flex justify-center pt-4">
          <LanguageSwitch />
        </footer>
      </main>
    </Container>
  );
}
