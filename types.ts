
export enum GameState {
  START = 'START',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER'
}

export enum Character {
  BABLU = 'BABLU',
  DABLU = 'DABLU'
}

export interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'LOG' | 'HONEY' | 'TRAP';
}

export interface GameScore {
  score: number;
  honeyCount: number;
}
