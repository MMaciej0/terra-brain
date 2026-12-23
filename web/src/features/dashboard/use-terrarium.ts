import { useEffect, useReducer, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  commandAckSchema,
  reportedBoardStatusMessageSchema,
  reportedLightStateMessageSchema,
  type LightState,
  type ReportedBoardStatus,
  type ReportedLightState,
} from '@terra-brain/contracts';

const ACK_TIMEOUT_MS = 5_000;
// How long the board gets to switch the relay and report back over MQTT.
const CONFIRM_TIMEOUT_MS = 10_000;

export type CommandError = 'rejected' | 'no_response';

/** 'connecting' only before the first connection, so the page doesn't flash a warning. */
export type Connection = 'connecting' | 'connected' | 'lost';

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

export function useTerrarium() {
  const [connection, setConnection] = useState<Connection>('connecting');
  const [board, setBoard] = useState<ReportedBoardStatus>('unknown');
  const [light, dispatch] = useReducer(lightReducer, initialLight);
  const socketRef = useRef<Socket | null>(null);
  const confirmTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const socket = io();
    socketRef.current = socket;

    socket.on('connect', () => setConnection('connected'));
    // Fires when the server can't be reached at all, e.g. it's down when the page opens.
    socket.on('connect_error', () => setConnection('lost'));
    socket.on('disconnect', () => {
      setConnection('lost');
      setBoard('unknown');
      dispatch({ type: 'disconnected' });
    });

    socket.on('light', (message: unknown) => {
      const parsed = reportedLightStateMessageSchema.safeParse(message);
      if (parsed.success)
        dispatch({ type: 'reported', state: parsed.data.state });
    });
    socket.on('board', (message: unknown) => {
      const parsed = reportedBoardStatusMessageSchema.safeParse(message);
      if (parsed.success) setBoard(parsed.data.state);
    });

    return () => {
      clearTimeout(confirmTimerRef.current);
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  const switchLight = async (target: LightState) => {
    const socket = socketRef.current;
    if (!socket?.connected) return;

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
    connection,
    board,
    light: light.state,
    pending: light.pending,
    commandError: light.error,
    switchLight,
  };
}
