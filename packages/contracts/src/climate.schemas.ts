import { z } from 'zod';

/** Message the board publishes on terra/climate/top: °C and %, one decimal. */
export const climateReadingSchema = z.object({
  temperature: z.number(),
  humidity: z.number(),
});
export type ClimateReading = z.infer<typeof climateReadingSchema>;

/**
 * Socket event `climate`, sent from the server to the page.
 * `reading` is null when the server has no current one: none yet, or the board is offline.
 */
export const reportedClimateMessageSchema = z.object({
  reading: climateReadingSchema.nullable(),
});
export type ReportedClimateMessage = z.infer<
  typeof reportedClimateMessageSchema
>;
