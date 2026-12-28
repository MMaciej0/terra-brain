import { useEffect, useState, type ReactNode } from 'react';
import { io } from 'socket.io-client';

import {
  SocketContext,
  type SocketStatus,
} from '@/features/realtime/socket-context';

export const SocketProvider = ({ children }: { children: ReactNode }) => {
  const [socket] = useState(() => io({ autoConnect: false }));
  const [status, setStatus] = useState<SocketStatus>('connecting');

  useEffect(() => {
    const onConnect = () => setStatus('connected');
    const onLost = () => setStatus('lost');

    socket.on('connect', onConnect);
    socket.on('connect_error', onLost);
    socket.on('disconnect', onLost);

    socket.connect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('connect_error', onLost);
      socket.off('disconnect', onLost);
      socket.disconnect();
    };
  }, [socket]);

  return <SocketContext value={{ socket, status }}>{children}</SocketContext>;
};
