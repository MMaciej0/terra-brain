import { useEffect, useState } from 'react';
import {
  reportedBoardStatusMessageSchema,
  type ReportedBoardStatus,
} from '@terra-brain/contracts';

import { useSocket } from '@/features/realtime/socket-context';

export function useBoard() {
  const { socket } = useSocket();
  const [board, setBoard] = useState<ReportedBoardStatus>('unknown');

  useEffect(() => {
    const onBoard = (message: unknown) => {
      const parsed = reportedBoardStatusMessageSchema.safeParse(message);
      if (parsed.success) setBoard(parsed.data.state);
    };
    // The server sends a fresh status as soon as the socket reconnects.
    const onDisconnect = () => setBoard('unknown');

    socket.on('board', onBoard);
    socket.on('disconnect', onDisconnect);

    return () => {
      socket.off('board', onBoard);
      socket.off('disconnect', onDisconnect);
    };
  }, [socket]);

  return board;
}
