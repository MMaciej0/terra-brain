import type { ReactNode } from 'react';
import { Droplet, Thermometer } from 'lucide-react';
import { cva } from 'class-variance-authority';
import { useTranslation } from 'react-i18next';
import type { ClimateReading } from '@terra-brain/contracts';

import { Card } from '@/components/ui/card';
import type { LiveStatus } from '@/features/dashboard/hooks/use-live-status';
import { cn } from '@/lib/utils';

type Look = 'live' | 'waiting' | 'offline';

const iconBoxVariants = cva(
  'flex size-13 shrink-0 items-center justify-center rounded-lg [&_svg]:size-6.5',
  {
    variants: {
      look: {
        live: 'bg-accent text-primary',
        waiting: 'bg-muted text-muted-foreground',
        offline: 'bg-warning text-warning-foreground',
      },
    },
  },
);

type ClimateCardProps = {
  reading: ClimateReading | null;
  live: LiveStatus;
};

export function ClimateCard({ reading, live }: ClimateCardProps) {
  const { t, i18n } = useTranslation('dashboard');

  const look: Look = reading
    ? 'live'
    : live === 'lost' || live === 'board-offline'
      ? 'offline'
      : 'waiting';
  const hint = reading ? 'live' : live === 'live' ? 'noReading' : live;

  // 23.1 in English, 23,1 in Polish.
  const number = new Intl.NumberFormat(i18n.resolvedLanguage, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  return (
    <Card asChild className="gap-4 p-4.5">
      <section aria-label={t('climate.label')}>
        <div className="flex items-center gap-3">
          <div className={iconBoxVariants({ look })}>
            <Thermometer />
          </div>
          <div className="min-w-0">
            <div className="text-sm text-muted-foreground">
              {t('climate.label')}
            </div>
            <div className="text-[22px] leading-7 font-bold">
              {t('climate.place')}
            </div>
          </div>
        </div>

        <div
          className={cn(
            'grid grid-cols-2 gap-3 transition-opacity',
            look === 'offline' && 'opacity-45',
          )}
        >
          <ClimateTile
            icon={<Thermometer />}
            label={t('climate.temperature')}
            value={reading && number.format(reading.temperature)}
            unit="°C"
          />
          <ClimateTile
            icon={<Droplet />}
            label={t('climate.humidity')}
            value={reading && number.format(reading.humidity)}
            unit="%"
          />
        </div>

        <p className="text-[15px] leading-[21px] text-muted-foreground">
          {t(`climate.hint.${hint}`)}
        </p>
      </section>
    </Card>
  );
}

type ClimateTileProps = {
  icon: ReactNode;
  label: string;
  value: string | null;
  unit: string;
};

function ClimateTile({ icon, label, value, unit }: ClimateTileProps) {
  return (
    <div className="flex h-30 min-w-0 flex-col justify-between rounded-xl border border-border bg-field px-4 py-3.5">
      <div className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground [&_svg]:size-4.5 [&_svg]:text-primary">
        {icon}
        {label}
      </div>
      <div className="flex items-baseline gap-1">
        {value === null ? (
          // The hint below says why there's no value.
          <span
            aria-hidden
            className="text-[40px] leading-11 font-bold text-muted-foreground"
          >
            –
          </span>
        ) : (
          <>
            <span className="text-[40px] leading-11 font-[750] tracking-[-1px] tabular-nums">
              {value}
            </span>
            <span className="text-lg leading-[22px] font-semibold text-muted-foreground">
              {unit}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
