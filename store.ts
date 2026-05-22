
import { create } from 'zustand';
import { GameStatus, PLAYER_SPEED_START } from './constants';

interface GameState {
  status: GameStatus;
  score: number;
  coins: number;
  distance: number;
  speed: number;
  highScore: number;
  
  startGame: () => void;
  endGame: () => void;
  resetGame: () => void;
  addCoin: () => void;
  updateDistance: (delta: number) => void;
  increaseSpeed: (delta: number) => void;
}

export const useGameStore = create<GameState>((set) => ({
  status: GameStatus.START,
  score: 0,
  coins: 0,
  distance: 0,
  speed: PLAYER_SPEED_START,
  highScore: Number(localStorage.getItem('temple-runner-highscore')) || 0,

  startGame: () => set({ status: GameStatus.PLAYING }),
  
  endGame: () => set((state) => {
    const newHighScore = Math.max(state.highScore, Math.floor(state.distance));
    localStorage.setItem('temple-runner-highscore', newHighScore.toString());
    return { status: GameStatus.GAMEOVER, highScore: newHighScore };
  }),

  resetGame: () => set({
    status: GameStatus.START,
    score: 0,
    coins: 0,
    distance: 0,
    speed: PLAYER_SPEED_START
  }),

  addCoin: () => set((state) => ({ 
    coins: state.coins + 1,
    score: state.score + 100 
  })),

  updateDistance: (delta: number) => set((state) => ({ 
    distance: state.distance + delta 
  })),

  increaseSpeed: (delta: number) => set((state) => ({ 
    speed: Math.min(state.speed + delta, 45) 
  }))
}));
