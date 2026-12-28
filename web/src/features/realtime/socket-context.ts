import { createContext, use } from 'react';
import type { Socket } from 'socket.io-client';

export type SocketStatus = 'connecting' | 'connected' | 'lost';

type SocketContextValue = {
  socket: Socket;
  status: SocketStatus;
};

export const SocketContext = createContext<SocketContextValue | null>(null);

export const useSocket = () => {
  const context = use(SocketContext);

  if (context === null) {
    throw new Error('useSocket must be used inside a SocketProvider');
  }
  return context;
};
