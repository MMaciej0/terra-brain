import { z } from 'zod';

/** The reply to a socket command such as `light:set`. */
export const commandAckSchema = z.discriminatedUnion('ok', [
  z.object({ ok: z.literal(true) }),
  z.object({ ok: z.literal(false), error: z.string() }),
]);
export type CommandAck = z.infer<typeof commandAckSchema>;
