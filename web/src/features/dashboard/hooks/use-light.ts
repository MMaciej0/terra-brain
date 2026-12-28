import { useEffect, useReducer, useRef } from 'react';
import {
  commandAckSchema,
  reportedLightStateMessageSchema,
  type LightState,
  type ReportedLightState,
} from '@terra-brain/contracts';

import { useSocket } from '@/features/realtime/socket-context';

const ACK_TIMEOUT_MS = 5_000;
// How long the board gets to switch the relay and report back over MQTT.
const CONFIRM_TIMEOUT_MS = 10_000;

export type CommandError = 'rejected' | 'no_response';

type Light = {
  state: ReportedLightState;
  pending: LightState | null;
  error: CommandError | null;
};

type LightAction =
  | { type: 'reported'; state: ReportedLightState }
  | { type: 'sent'; target: LightState }
  | { type: 'failed'; target: LightState; error: CommandError }
  | { type: 'disconnected' };

const initialLight: Light = { state: 'unknown', pending: null, error: null };

function lightReducer(light: Light, action: LightAction): Light {
  switch (action.type) {
    case 'reported':
      return {
        ...light,
        state: action.state,
        pending: action.state === light.pending ? null : light.pending,
      };
    case 'sent':
      return { ...light, pending: action.target, error: null };
    case 'failed':
      // A late failure of a command that already finished, or was replaced, changes nothing.
      if (light.pending !== action.target) return light;
      return { ...light, pending: null, error: action.error };
    case 'disconnected':
      // Offline we can't know what changes, so don't show the old state as current.
      // The server sends a fresh snapshot as soon as the socket reconnects.
      return initialLight;
  }
}

export function useLight() {
  const { socket } = useSocket();
  const [light, dispatch] = useReducer(lightReducer, initialLight);
  const confirmTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onLight = (message: unknown) => {
      const parsed = reportedLightStateMessageSchema.safeParse(message);
      if (parsed.success)
        dispatch({ type: 'reported', state: parsed.data.state });
    };
    const onDisconnect = () => dispatch({ type: 'disconnected' });

    socket.on('light', onLight);
    socket.on('disconnect', onDisconnect);

    return () => {
      clearTimeout(confirmTimerRef.current);
      socket.off('light', onLight);
      socket.off('disconnect', onDisconnect);
    };
  }, [socket]);

  const switchLight = async (target: LightState) => {
    if (!socket.connected) return;

    clearTimeout(confirmTimerRef.current);
    dispatch({ type: 'sent', target });

    try {
      const reply: unknown = await socket
        .timeout(ACK_TIMEOUT_MS)
        .emitWithAck('light:set', { state: target });
      const ack = commandAckSchema.safeParse(reply);
      if (!ack.success || !ack.data.ok) {
        dispatch({ type: 'failed', target, error: 'rejected' });
        return;
      }
    } catch {
      dispatch({ type: 'failed', target, error: 'no_response' });
      return;
    }

    // The ack only means the server passed the command on. Pending ends when the
    // board reports the new state ('reported'), or here if it never does.
    confirmTimerRef.current = setTimeout(() => {
      dispatch({ type: 'failed', target, error: 'no_response' });
    }, CONFIRM_TIMEOUT_MS);
  };

  return {
    state: light.state,
    pending: light.pending,
    error: light.error,
    switchLight,
  };
}
