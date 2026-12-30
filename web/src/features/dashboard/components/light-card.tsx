import { Lightbulb, Moon, Sun } from 'lucide-react';
import { cva } from 'class-variance-authority';
import { useTranslation } from 'react-i18next';
import type { LightState, ReportedLightState } from '@terra-brain/contracts';

import { Card } from '@/components/ui/card';
import type { CommandError } from '@/features/dashboard/hooks/use-light';
import type { LiveStatus } from '@/features/dashboard/hooks/use-live-status';
import { cn } from '@/lib/utils';

const iconBoxVariants = cva(
  'flex size-13 shrink-0 items-center justify-center rounded-lg [&_svg]:size-6.5',
  {
    variants: {
      state: {
        on: 'bg-lamp-glow text-lamp-foreground',
        off: 'bg-idle text-idle-foreground',
        unknown: 'bg-muted text-muted-foreground',
      },
    },
  },
);

type LightCardProps = {
  state: ReportedLightState;
  /** The state asked for and not yet confirmed by the board. */
  pending: LightState | null;
  live: LiveStatus;
  error: CommandError | null;
  onSet: (state: LightState) => void;
  /** Extra part under a thin line, such as the schedule. */
  children?: React.ReactNode;
};

export function LightCard({
  state,
  pending,
  live,
  error,
  onSet,
  children,
}: LightCardProps) {
  const { t } = useTranslation('dashboard');
  const locked = live !== 'live' || pending !== null;
  const showError = pending === null && live === 'live' && error !== null;
  const hint =
    pending !== null
      ? t('light.hint.pending')
      : live !== 'live'
        ? t(`light.lock.${live}`)
        : error !== null
          ? t(`light.error.${error}`)
          : t('light.hint.idle');

  return (
    <Card className="min-w-0 gap-4 p-4.5">
      <div className="flex items-center gap-3">
        <div className={iconBoxVariants({ state })}>
          <Lightbulb />
        </div>
        <div className="min-w-0">
          <div className="text-sm text-muted-foreground">
            {t('light.label')}
          </div>
          <div className="text-[22px] leading-7 font-bold">
            {t(`light.title.${state}`)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <LightTile
          target="on"
          current={state === 'on'}
          pending={pending === 'on'}
          locked={locked}
          onSet={onSet}
        />
        <LightTile
          target="off"
          current={state === 'off'}
          pending={pending === 'off'}
          locked={locked}
          onSet={onSet}
        />
      </div>

      <p
        role={showError ? 'alert' : undefined}
        className={cn(
          'text-[15px] leading-[21px] text-muted-foreground',
          showError && 'font-medium text-destructive',
        )}
      >
        {hint}
      </p>

      {children && (
        <>
          <div className="h-px bg-secondary" />
          {children}
        </>
      )}
    </Card>
  );
}

const tileVariants = cva(
  'flex h-34 w-full flex-col items-start justify-between rounded-xl p-4 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40 [&_svg]:size-7.5',
  {
    variants: {
      look: {
        idle: 'border border-border bg-card text-primary hover:bg-muted',
        pending: 'border-2 border-dashed border-primary bg-accent text-primary',
        currentOn: 'border-2 border-lamp-border bg-lamp text-lamp-foreground',
        currentOff: 'border-2 border-idle-border bg-idle text-idle-foreground',
        locked:
          'cursor-not-allowed border border-border bg-card text-primary opacity-45',
      },
    },
  },
);

type LightTileProps = {
  target: LightState;
  current: boolean;
  pending: boolean;
  locked: boolean;
  onSet: (state: LightState) => void;
};

function LightTile({
  target,
  current,
  pending,
  locked,
  onSet,
}: LightTileProps) {
  const { t } = useTranslation('dashboard');
  const look = pending
    ? 'pending'
    : current
      ? target === 'on'
        ? 'currentOn'
        : 'currentOff'
      : locked
        ? 'locked'
        : 'idle';
  const Icon = target === 'on' ? Sun : Moon;

  return (
    <button
      type="button"
      // The current state isn't tappable: pressing "Turn on" while it's on does nothing.
      disabled={current || locked}
      aria-pressed={current}
      aria-busy={pending}
      onClick={() => onSet(target)}
      className={tileVariants({ look })}
    >
      <Icon />
      <span className="flex flex-col gap-0.5">
        <span className="text-[19px] leading-6 font-bold text-foreground">
          {target === 'on' ? t('light.turnOn') : t('light.turnOff')}
        </span>
        <span className="min-h-4.5 text-sm leading-4.5 font-medium text-muted-foreground">
          {pending ? t('light.switching') : current ? t('light.current') : ''}
        </span>
      </span>
    </button>
  );
}
