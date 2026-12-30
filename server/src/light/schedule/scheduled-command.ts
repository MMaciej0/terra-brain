import type { LightSchedule, LightState } from '@terra-brain/contracts';

// What a wall clock in this zone shows at `now`, as 'HH:MM'.
// Example: 2026-12-31T22:30:00Z in 'Europe/Warsaw' gives '23:30'.
export const timeInZone = (now: Date, timeZone: string): string =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23', // midnight as '00:15', never '24:15'
  }).format(now);

export const scheduledCommand = (
  schedule: LightSchedule | null,
  now: Date,
): LightState | null => {
  if (!schedule?.enabled) {
    return null;
  }

  const clock = timeInZone(now, schedule.time_zone);

  if (clock === schedule.off_at) {
    return 'off';
  }

  if (clock === schedule.on_at) {
    return 'on';
  }

  return null;
};
