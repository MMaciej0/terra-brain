import { z } from 'zod';

/** The light's on/off value, used in every light message. */
export const lightStateSchema = z.enum(['on', 'off']);
export type LightState = z.infer<typeof lightStateSchema>;

/** Body of POST /light/set. */
export const setLightBodySchema = z.object({ state: lightStateSchema });
export type SetLightBody = z.infer<typeof setLightBodySchema>;

/** Message the board publishes on terra/light/state. */
export const lightStateMessageSchema = z.object({ state: lightStateSchema });
export type LightStateMessage = z.infer<typeof lightStateMessageSchema>;

/** Whether the board is connected to the broker. */
export const boardStatusSchema = z.enum(['online', 'offline']);
export type BoardStatus = z.infer<typeof boardStatusSchema>;

/** Message on terra/status: the board sends online, the broker sends its last will (offline). */
export const boardStatusMessageSchema = z.object({ state: boardStatusSchema });
export type BoardStatusMessage = z.infer<typeof boardStatusMessageSchema>;
