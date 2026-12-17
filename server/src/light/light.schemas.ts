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
