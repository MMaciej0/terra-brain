import { lightScheduleSchema } from '@terra-brain/contracts';

// The rules live in contracts; tested here because the server is what enforces them.
describe('lightScheduleSchema', () => {
  const valid = {
    enabled: true,
    off_at: '23:30',
    on_at: '08:00',
    time_zone: 'Europe/Warsaw',
  };

  const issuesOf = (input: unknown) => {
    const result = lightScheduleSchema.safeParse(input);
    return result.success
      ? []
      : result.error.issues.map(({ path, message }) => ({
          path: path.join('.'),
          message,
        }));
  };

  it('accepts a valid schedule', () => {
    expect(issuesOf(valid)).toEqual([]);
  });

  it('accepts times that cross midnight either way', () => {
    expect(issuesOf({ ...valid, off_at: '08:00', on_at: '23:30' })).toEqual([]);
  });

  it.each(['24:00', '7:30', '23:60', '23:30:00', ''])(
    'rejects the time %j',
    (time) => {
      expect(issuesOf({ ...valid, off_at: time })).toEqual([
        { path: 'off_at', message: 'invalid_time' },
      ]);
    },
  );

  it('rejects equal times under on_at', () => {
    expect(issuesOf({ ...valid, on_at: valid.off_at })).toEqual([
      { path: 'on_at', message: 'times_must_differ' },
    ]);
  });

  it('rejects an unknown time zone', () => {
    expect(issuesOf({ ...valid, time_zone: 'Europe/Warsw' })).toEqual([
      { path: 'time_zone', message: 'invalid_time_zone' },
    ]);
  });
});
