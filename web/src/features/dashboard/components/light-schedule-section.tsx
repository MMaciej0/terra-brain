import { useState } from 'react';
import { Clock, Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { LightSchedule, LightState } from '@terra-brain/contracts';

import { TimeSelect } from '@/components/time-select';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import type { LightScheduleState } from '@/features/dashboard/hooks/use-light-schedule';
import { cn } from '@/lib/utils';

// What the form starts with when nothing is saved yet: lamp off for the night.
const DEFAULT_TIMES = { off_at: '23:30', on_at: '08:00' };

const browserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

const clockIn = (timeZone: string) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date());

// The same rule as the server's expectedState: the lamp is off from off_at until on_at,
// and that stretch can wrap past midnight (23:30 → 08:00).
const isOffAt = (clock: string, { off_at, on_at }: LightSchedule) =>
  off_at > on_at
    ? clock >= off_at || clock < on_at
    : clock >= off_at && clock < on_at;

const nextChange = (
  schedule: LightSchedule,
): { state: LightState; at: string } =>
  isOffAt(clockIn(schedule.time_zone), schedule)
    ? { state: 'on', at: schedule.on_at }
    : { state: 'off', at: schedule.off_at };

const percentOfDay = (time: string) => {
  const [h = 0, m = 0] = time.split(':').map(Number);
  return ((h * 60 + m) / (24 * 60)) * 100;
};

type LightScheduleSectionProps = {
  schedule: LightScheduleState;
};

export function LightScheduleSection({ schedule }: LightScheduleSectionProps) {
  const { t } = useTranslation(['dashboard', 'common']);
  const [draft, setDraft] = useState<typeof DEFAULT_TIMES | null>(null);
  const [timesClash, setTimesClash] = useState(false);

  if (schedule.status === 'loading') {
    return <ScheduleHeader title={t('light.schedule.loading')} muted />;
  }

  if (schedule.status === 'error') {
    return (
      <>
        <ScheduleHeader title={t('light.schedule.loadFailed')} muted />
        <p
          role="alert"
          className="text-[15px] leading-5.25 font-medium text-destructive"
        >
          {t(`common:requestErrors.${schedule.error}`)}
        </p>
      </>
    );
  }

  const saved = schedule.schedule;

  const startEditing = () => {
    setTimesClash(false);
    setDraft(
      saved ? { off_at: saved.off_at, on_at: saved.on_at } : DEFAULT_TIMES,
    );
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    if (draft.off_at === draft.on_at) {
      setTimesClash(true);
      return;
    }

    const ok = await schedule.save({
      enabled: saved?.enabled ?? true,
      ...draft,
      time_zone: browserTimeZone(),
    });
    if (ok) setDraft(null);
  };

  if (draft) {
    const errorId = 'light-schedule-error';
    const error = timesClash
      ? t('common:validation.times_must_differ')
      : schedule.saveError
        ? t(`common:requestErrors.${schedule.saveError}`)
        : null;

    return (
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <ScheduleHeader
          title={saved ? t('light.schedule.edit') : t('light.schedule.setUp')}
        />
        <div className="grid grid-cols-2 gap-3">
          <TimeField
            id="light-on-at"
            icon={<Sun />}
            label={t('light.schedule.onAt')}
            value={draft.on_at}
            onChange={(on_at) => {
              setTimesClash(false);
              setDraft({ ...draft, on_at });
            }}
            invalid={timesClash}
            describedBy={error ? errorId : undefined}
          />
          <TimeField
            id="light-off-at"
            icon={<Moon />}
            label={t('light.schedule.offAt')}
            value={draft.off_at}
            onChange={(off_at) => {
              setTimesClash(false);
              setDraft({ ...draft, off_at });
            }}
            invalid={timesClash}
            describedBy={error ? errorId : undefined}
          />
        </div>
        {error ? (
          <p
            id={errorId}
            role="alert"
            className="text-sm leading-5 font-semibold text-destructive"
          >
            {error}
          </p>
        ) : (
          <p className="text-sm leading-5 text-muted-foreground">
            {t('light.schedule.timeZone', { zone: browserTimeZone() })}
          </p>
        )}
        <div className="flex gap-2.5">
          <Button
            type="submit"
            size="sm"
            className="rounded-md"
            disabled={schedule.saving}
          >
            {schedule.saving
              ? t('light.schedule.saving')
              : t('light.schedule.save')}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-md"
            disabled={schedule.saving}
            onClick={() => setDraft(null)}
          >
            {t('light.schedule.cancel')}
          </Button>
        </div>
      </form>
    );
  }

  if (!saved) {
    return (
      <>
        <ScheduleHeader title={t('light.schedule.empty')} muted />
        <p className="text-[15px] leading-5.25 text-muted-foreground">
          {t('light.schedule.emptyHint')}
        </p>
        <div>
          <Button
            type="button"
            size="sm"
            className="rounded-md"
            onClick={startEditing}
          >
            {t('light.schedule.setUp')}
          </Button>
        </div>
      </>
    );
  }

  const next = nextChange(saved);

  return (
    <>
      <ScheduleHeader
        title={t('light.schedule.summary', {
          off: saved.off_at,
          on: saved.on_at,
        })}
        muted={!saved.enabled}
        action={
          <Switch
            checked={saved.enabled}
            disabled={schedule.saving}
            aria-label={t('light.schedule.toggle')}
            onCheckedChange={(enabled) =>
              void schedule.save({ ...saved, enabled })
            }
          />
        }
      />
      <DayBar schedule={saved} />
      {schedule.saveError && (
        <p
          role="alert"
          className="text-sm leading-5 font-semibold text-destructive"
        >
          {t(`common:requestErrors.${schedule.saveError}`)}
        </p>
      )}
      <div className="flex items-center justify-between gap-3">
        <span
          className={cn(
            'text-[15px] leading-5.25',
            saved.enabled
              ? 'font-semibold text-success-foreground'
              : 'text-muted-foreground',
          )}
        >
          {saved.enabled
            ? t(`light.schedule.next.${next.state}`, { at: next.at })
            : t('light.schedule.paused')}
        </span>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={startEditing}
        >
          {t('light.schedule.editTimes')}
        </Button>
      </div>
    </>
  );
}

type ScheduleHeaderProps = {
  title: string;
  muted?: boolean;
  action?: React.ReactNode;
};

function ScheduleHeader({ title, muted, action }: ScheduleHeaderProps) {
  const { t } = useTranslation('dashboard');

  return (
    <div className="flex items-center gap-3">
      <div
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-sm [&_svg]:size-5.5',
          muted ? 'bg-muted text-muted-foreground' : 'bg-accent text-primary',
        )}
      >
        <Clock />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm text-muted-foreground">
          {t('light.schedule.label')}
        </div>
        <div className="text-[17px] leading-5.5 font-bold tabular-nums">
          {title}
        </div>
      </div>
      {action}
    </div>
  );
}

type TimeFieldProps = {
  id: string;
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (value: string) => void;
  invalid: boolean;
  describedBy: string | undefined;
};

function TimeField({ id, icon, label, ...select }: TimeFieldProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label
        htmlFor={id}
        className="flex items-center gap-1.5 text-sm font-semibold [&_svg]:size-4.5 [&_svg]:text-muted-foreground"
      >
        {icon}
        {label}
      </label>
      <TimeSelect id={id} label={label} {...select} />
    </div>
  );
}

function DayBar({ schedule }: { schedule: LightSchedule }) {
  const off = percentOfDay(schedule.off_at);
  const on = percentOfDay(schedule.on_at);
  const wraps = off > on;
  const dark = schedule.enabled ? 'bg-idle-foreground' : 'bg-idle-border/60';

  return (
    // Decoration only: the times are already written in the header.
    <div aria-hidden="true" className="flex flex-col gap-1.5">
      <div
        className={cn(
          'relative h-3 overflow-hidden rounded-full',
          schedule.enabled ? 'bg-lamp-glow' : 'bg-muted',
        )}
      >
        {wraps ? (
          <>
            <div
              className={cn('absolute inset-y-0 left-0', dark)}
              style={{ width: `${on}%` }}
            />
            <div
              className={cn('absolute inset-y-0 right-0', dark)}
              style={{ left: `${off}%` }}
            />
          </>
        ) : (
          <div
            className={cn('absolute inset-y-0', dark)}
            style={{ left: `${off}%`, width: `${on - off}%` }}
          />
        )}
      </div>
      <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>00</span>
        <span>06</span>
        <span>12</span>
        <span>18</span>
        <span>24</span>
      </div>
    </div>
  );
}
