import { useEffect, useState } from 'react';
import {
  reportedClimateMessageSchema,
  type ClimateReading,
} from '@terra-brain/contracts';

import { useSocket } from '@/features/realtime/socket-context';

export function useClimate() {
  const { socket } = useSocket();
  const [reading, setReading] = useState<ClimateReading | null>(null);

  useEffect(() => {
    const onClimate = (message: unknown) => {
      const parsed = reportedClimateMessageSchema.safeParse(message);
      if (parsed.success) setReading(parsed.data.reading);
    };
    const onDisconnect = () => setReading(null);

    socket.on('climate', onClimate);
    socket.on('disconnect', onDisconnect);

    return () => {
      socket.off('climate', onClimate);
      socket.off('disconnect', onDisconnect);
    };
  }, [socket]);

  return reading;
}
