import type { LightSchedule } from '@terra-brain/contracts';
import { scheduledCommand, timeInZone } from './scheduled-command.js';

describe('timeInZone', () => {
  it('shows Warsaw winter time (UTC+1)', () => {
    expect(timeInZone(new Date('2026-12-31T22:30:00Z'), 'Europe/Warsaw')).toBe(
      '23:30',
    );
  });

  it('shows Warsaw summer time (UTC+2)', () => {
    expect(timeInZone(new Date('2026-07-01T21:30:00Z'), 'Europe/Warsaw')).toBe(
      '23:30',
    );
  });

  it('shows midnight as 00, not 24', () => {
    expect(timeInZone(new Date('2026-12-31T23:15:00Z'), 'Europe/Warsaw')).toBe(
      '00:15',
    );
  });

  it('uses the zone it is given', () => {
    expect(timeInZone(new Date('2026-12-31T22:30:00Z'), 'Asia/Tokyo')).toBe(
      '07:30',
    );
  });
});

describe('scheduledCommand', () => {
  const schedule: LightSchedule = {
    enabled: true,
    off_at: '23:30',
    on_at: '08:00',
    time_zone: 'Europe/Warsaw',
  };

  // 23:30 in Warsaw on New Year's Eve
  const offTime = new Date('2026-12-31T22:30:00Z');
  // 08:00 in Warsaw on New Year's Day
  const onTime = new Date('2027-01-01T07:00:00Z');

  it('returns null when there is no schedule', () => {
    expect(scheduledCommand(null, offTime)).toBeNull();
  });

  it('returns null when the schedule is turned off', () => {
    expect(
      scheduledCommand({ ...schedule, enabled: false }, offTime),
    ).toBeNull();
  });

  it('returns off at off_at', () => {
    expect(scheduledCommand(schedule, offTime)).toBe('off');
  });

  it('returns on at on_at', () => {
    expect(scheduledCommand(schedule, onTime)).toBe('on');
  });

  it('returns off at off_at in summer time too', () => {
    expect(scheduledCommand(schedule, new Date('2026-07-01T21:30:00Z'))).toBe(
      'off',
    );
  });

  it('returns null in any other minute', () => {
    expect(
      scheduledCommand(schedule, new Date('2026-12-31T22:31:00Z')),
    ).toBeNull();
  });

  it('ignores seconds within the matching minute', () => {
    expect(scheduledCommand(schedule, new Date('2026-12-31T22:30:59Z'))).toBe(
      'off',
    );
  });
});
