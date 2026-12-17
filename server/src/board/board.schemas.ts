import { z } from 'zod';

/** Whether the board is connected to the broker. */
export const boardStatusSchema = z.enum(['online', 'offline']);
export type BoardStatus = z.infer<typeof boardStatusSchema>;

/** Message on terra/status: the board sends online, the broker sends its last will (offline). */
export const boardStatusMessageSchema = z.object({ state: boardStatusSchema });
export type BoardStatusMessage = z.infer<typeof boardStatusMessageSchema>;
