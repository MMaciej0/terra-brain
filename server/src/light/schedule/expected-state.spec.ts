import type { LightSchedule } from '@terra-brain/contracts';
import { expectedState } from './expected-state.js';

describe('expectedState', () => {
  // Builds a moment when a clock in Warsaw shows `clock` (winter, UTC+1).
  const warsaw = (clock: string) => new Date(`2026-12-31T${clock}:00+01:00`);

  describe('when the off time wraps past midnight (23:30 → 08:00)', () => {
    const schedule: LightSchedule = {
      enabled: true,
      off_at: '23:30',
      on_at: '08:00',
      time_zone: 'Europe/Warsaw',
    };

    it.each([
      ['23:29', 'on'],
      ['23:30', 'off'],
      ['00:00', 'off'],
      ['03:00', 'off'],
      ['07:59', 'off'],
      ['08:00', 'on'],
      ['14:00', 'on'],
    ])('at %s the lamp should be %s', (clock, state) => {
      expect(expectedState(schedule, warsaw(clock))).toBe(state);
    });
  });

  describe('when the off time stays within one day (01:00 → 09:00)', () => {
    const schedule: LightSchedule = {
      enabled: true,
      off_at: '01:00',
      on_at: '09:00',
      time_zone: 'Europe/Warsaw',
    };

    it.each([
      ['00:59', 'on'],
      ['01:00', 'off'],
      ['05:00', 'off'],
      ['08:59', 'off'],
      ['09:00', 'on'],
      ['23:30', 'on'],
    ])('at %s the lamp should be %s', (clock, state) => {
      expect(expectedState(schedule, warsaw(clock))).toBe(state);
    });
  });

  it('returns null when there is no schedule', () => {
    expect(expectedState(null, warsaw('03:00'))).toBeNull();
  });

  it('returns null when the schedule is turned off', () => {
    const schedule: LightSchedule = {
      enabled: false,
      off_at: '23:30',
      on_at: '08:00',
      time_zone: 'Europe/Warsaw',
    };

    expect(expectedState(schedule, warsaw('03:00'))).toBeNull();
  });
});
