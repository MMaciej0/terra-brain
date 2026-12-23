import { useState } from 'react';
import type { LightState, ReportedLightState } from '@terra-brain/contracts';

import { Container } from '@/components/container';
import { Logo } from '@/components/logo';
import { useAuth } from '@/features/auth/auth-context';
import { SignOutButton } from '@/features/auth/sign-out-button';
import { Greeting } from '@/features/dashboard/greeting';
import { LightCard } from '@/features/dashboard/light-card';

export function DashboardPage() {
  const { user } = useAuth();
  // TODO: demo state so the tiles can be clicked. Replace with the socket: `light` events
  // set the state, `light:set` sends the command, and the ack clears pending.
  const [light, setLight] = useState<ReportedLightState>('off');
  const [pending, setPending] = useState<LightState | null>(null);

  const setLightDemo = (target: LightState) => {
    setPending(target);
    setTimeout(() => {
      setLight(target);
      setPending(null);
    }, 1400);
  };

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

        <div className="flex flex-wrap items-start gap-4">
          <LightCard
            state={light}
            pending={pending}
            disabled={false}
            onSet={setLightDemo}
          />
        </div>
      </main>
    </Container>
  );
}
