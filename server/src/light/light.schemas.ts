import { z } from 'zod';

/** The light's on/off value, used in every light message. */
export const lightStateSchema = z.enum(['on', 'off']);
export type LightState = z.infer<typeof lightStateSchema>;

/** Socket command `light:set`, sent from the page to the server. */
export const setLightCommandSchema = z.object({ state: lightStateSchema });
export type SetLightCommand = z.infer<typeof setLightCommandSchema>;

/** Message the board publishes on terra/light/state. */
export const lightStateMessageSchema = z.object({ state: lightStateSchema });
export type LightStateMessage = z.infer<typeof lightStateMessageSchema>;

/** What the server knows about the light: the last state the board reported, or 'unknown'.
 * Never sent to the board, so commands and board messages keep using lightStateSchema. */
export const reportedLightStateSchema = z.enum([
  ...lightStateSchema.options,
  'unknown',
]);
export type ReportedLightState = z.infer<typeof reportedLightStateSchema>;

/** Socket event `light`, sent from the server to the page. */
export const reportedLightStateMessageSchema = z.object({
  state: reportedLightStateSchema,
});
export type ReportedLightStateMessage = z.infer<
  typeof reportedLightStateMessageSchema
>;
