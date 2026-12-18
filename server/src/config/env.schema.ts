import { z } from 'zod';

export const envSchema = z.object({
  MQTT_URL: z.url({ protocol: /^mqtts?$/ }),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  PORT: z.coerce.number().default(3000),
});

export type Env = z.infer<typeof envSchema>;
