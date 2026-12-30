import { z } from 'zod';
import type { ValidationMessage } from './validation-messages.js';

const isTimeZone = (name: string) => {
  try {
    new Intl.DateTimeFormat('en', { timeZone: name });
    return true;
  } catch {
    return false;
  }
};

/** A time like '23:30' on a 24-hour clock. */
export const timeOfDaySchema = z
  .string()
  .regex(
    /^([01][0-9]|2[0-3]):[0-5][0-9]$/,
    'invalid_time' satisfies ValidationMessage,
  );

/** Body of PUT /api/light/schedule, and the schedule itself. */
export const lightScheduleSchema = z
  .object({
    enabled: z.boolean(),
    off_at: timeOfDaySchema,
    on_at: timeOfDaySchema,
    // A zone name like 'Europe/Warsaw'. The times are read on a clock in this zone.
    time_zone: z
      .string()
      .refine(isTimeZone, 'invalid_time_zone' satisfies ValidationMessage),
  })
  .refine((schedule) => schedule.off_at !== schedule.on_at, {
    message: 'times_must_differ' satisfies ValidationMessage,
    path: ['on_at'],
  });
export type LightSchedule = z.infer<typeof lightScheduleSchema>;

/** Body of GET /api/light/schedule. `schedule` is null until the first save. */
export const lightScheduleResponseSchema = z.object({
  schedule: lightScheduleSchema.nullable(),
});
export type LightScheduleResponse = z.infer<typeof lightScheduleResponseSchema>;
