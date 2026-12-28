import type { ReportedBoardStatus } from '@terra-brain/contracts';

import { useSocket } from '@/features/realtime/socket-context';

/**
 * Whether live data from the board can be trusted right now, and if not, why.
 * 'waiting': the first connection, or connected but the board hasn't reported in yet.
 */
export type LiveStatus = 'live' | 'waiting' | 'lost' | 'board-offline';

export function useLiveStatus(board: ReportedBoardStatus): LiveStatus {
  const { status } = useSocket();

  if (status === 'lost') return 'lost';
  if (status === 'connecting') return 'waiting';
  if (board === 'offline') return 'board-offline';
  // 'unknown' right after a reconnect: the board's status hasn't arrived yet.
  if (board === 'unknown') return 'waiting';
  return 'live';
}
