import { WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Container } from '@/components/container';
import { Logo } from '@/components/logo';
import { Alert } from '@/components/ui/alert';
import { useAuth } from '@/features/auth/auth-context';
import { AccountMenu } from '@/features/auth/components/account-menu';
import { BoardCard } from '@/features/dashboard/components/board-card';
import { ClimateCard } from '@/features/dashboard/components/climate-card';
import { Greeting } from '@/features/dashboard/components/greeting';
import { LightCard } from '@/features/dashboard/components/light-card';
import { LightScheduleSection } from '@/features/dashboard/components/light-schedule-section';
import { useBoard } from '@/features/dashboard/hooks/use-board';
import { useClimate } from '@/features/dashboard/hooks/use-climate';
import { useLight } from '@/features/dashboard/hooks/use-light';
import { useLightSchedule } from '@/features/dashboard/hooks/use-light-schedule';
import { useLiveStatus } from '@/features/dashboard/hooks/use-live-status';

export function DashboardPage() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const board = useBoard();
  const live = useLiveStatus(board);
  const light = useLight();
  const lightSchedule = useLightSchedule();
  const climate = useClimate();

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
          <AccountMenu />
        </header>

        <Greeting name={user?.name ?? null} />

        {live === 'lost' && (
          <Alert variant="warning">
            <WifiOff />
            {t('connectionLost')}
          </Alert>
        )}

        {/* Read-only cards on the left, the light (an action) on the right from md up. */}
        <div className="grid items-start gap-4 md:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-4">
            <BoardCard status={board} />
            <ClimateCard reading={climate} live={live} />
          </div>
          <LightCard
            state={light.state}
            pending={light.pending}
            live={live}
            error={light.error}
            onSet={light.switchLight}
          >
            <LightScheduleSection schedule={lightSchedule} />
          </LightCard>
        </div>
      </main>
    </Container>
  );
}
