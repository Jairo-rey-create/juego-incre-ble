export type GameMode = 'NORMAL' | 'EXTREME' | 'BIBLICAL' | 'CHAOTIC' | 'TIKTOK';

export interface Player {
  id: string;
  name: string;
  isOrganizer: boolean;
  word?: string;
  isInfiltrator: boolean;
  votedFor?: string;
  isEliminated: boolean;
}

export interface GameState {
  roomId: string;
  players: Player[];
  status: 'LOBBY' | 'PLAYING' | 'VOTING' | 'REVEAL';
  mode: GameMode;
  category?: string;
  round: number;
  currentTurn: number;
  infiltratorWord?: string;
  commonWord?: string;
}

export type ServerMessage = 
  | { type: 'STATE_UPDATE'; state: GameState }
  | { type: 'ERROR'; message: string }
  | { type: 'TICK'; seconds: number };

export type ClientMessage =
  | { type: 'JOIN_ROOM'; name: string; roomId: string }
  | { type: 'START_GAME'; category: string; mode: GameMode }
  | { type: 'NEXT_TURN' }
  | { type: 'START_VOTING' }
  | { type: 'VOTE'; targetId: string }
  | { type: 'NEXT_ROUND' }
  | { type: 'RESET_GAME' };
