import { z } from 'zod';

/** Whether the board is connected to the broker. */
export const boardStatusSchema = z.enum(['online', 'offline']);
export type BoardStatus = z.infer<typeof boardStatusSchema>;

/** Message on terra/status: the board sends online, the broker sends its last will (offline). */
export const boardStatusMessageSchema = z.object({ state: boardStatusSchema });
export type BoardStatusMessage = z.infer<typeof boardStatusMessageSchema>;

/**
 * What the server knows about the board: its last status, or 'unknown' before the first
 * message and while the server can't reach the broker. Never published to MQTT.
 */
export const reportedBoardStatusSchema = z.enum([
  ...boardStatusSchema.options,
  'unknown',
]);
export type ReportedBoardStatus = z.infer<typeof reportedBoardStatusSchema>;

/** Socket event `board`, sent from the server to the page. */
export const reportedBoardStatusMessageSchema = z.object({
  state: reportedBoardStatusSchema,
});
export type ReportedBoardStatusMessage = z.infer<
  typeof reportedBoardStatusMessageSchema
>;
