
export const LANE_WIDTH = 3.5;
export const LANES = [-LANE_WIDTH, 0, LANE_WIDTH];

export const PLAYER_SPEED_START = 15;
export const PLAYER_SPEED_MAX = 45;
export const PLAYER_SPEED_INC = 0.05;

export const TRACK_SEGMENT_LENGTH = 40;
export const INITIAL_SEGMENTS = 10;
export const MAX_SEGMENTS = 15;

export const JUMP_FORCE = 15;
export const GRAVITY = -40;

export enum GameStatus {
  START = 'START',
  PLAYING = 'PLAYING',
  GAMEOVER = 'GAMEOVER'
}

export enum ObstacleType {
  LOW = 'LOW',     // Must jump
  HIGH = 'HIGH',   // Must slide
  WALL = 'WALL',   // Blocked
  NONE = 'NONE'
}
