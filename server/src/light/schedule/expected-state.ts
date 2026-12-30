import type { LightSchedule, LightState } from '@terra-brain/contracts';
import { timeInZone } from './scheduled-command.js';

// The state the lamp should be in right now, for when the board starts up
// with its relay off. 'HH:MM' text compares like time: '07:59' < '08:00'.
export const expectedState = (
  schedule: LightSchedule | null,
  now: Date,
): LightState | null => {
  if (!schedule?.enabled) {
    return null;
  }

  const clock = timeInZone(now, schedule.time_zone);
  const { off_at, on_at } = schedule;

  // Off 23:30 → on 08:00 wraps past midnight, so the lamp is off late at
  // night OR early in the morning. Off 01:00 → on 09:00 doesn't wrap.
  const isOff =
    off_at > on_at
      ? clock >= off_at || clock < on_at
      : clock >= off_at && clock < on_at;

  return isOff ? 'off' : 'on';
};
