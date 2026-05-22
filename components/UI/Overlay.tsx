
import React from 'react';
import { GameStatus } from '../../constants';
import { useGameStore } from '../../store';
import { Play, RotateCcw, Award } from 'lucide-react';

interface OverlayProps {
  status: GameStatus;
}

const Overlay: React.FC<OverlayProps> = ({ status }) => {
  const startGame = useGameStore((state) => state.startGame);
  const resetGame = useGameStore((state) => state.resetGame);
  const highScore = useGameStore((state) => state.highScore);
  const distance = useGameStore((state) => state.distance);

  if (status === GameStatus.PLAYING) return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50">
      <div className="bg-slate-900/80 p-10 rounded-3xl border border-white/20 shadow-2xl max-w-md w-full text-center text-white transform transition-all">
        {status === GameStatus.START && (
          <>
            <h1 className="text-5xl font-black mb-2 tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-blue-400 to-emerald-400">
              TEMPLE RUNNER
            </h1>
            <p className="text-slate-400 mb-8">Swipe or use Arrow Keys to dodge obstacles and survive as long as possible.</p>
            
            <div className="mb-8 flex items-center justify-center gap-2 text-slate-300">
              <Award className="text-yellow-400" />
              <span className="font-semibold">All-time High: {highScore}m</span>
            </div>

            <button
              onClick={startGame}
              className="w-full bg-blue-600 hover:bg-blue-500 py-4 rounded-xl font-bold text-xl flex items-center justify-center gap-3 transition-colors group"
            >
              <Play fill="currentColor" className="group-hover:scale-110 transition-transform" />
              START RUN
            </button>
          </>
        )}

        {status === GameStatus.GAMEOVER && (
          <>
            <h2 className="text-4xl font-black mb-1 text-red-500">RUN ENDED</h2>
            <div className="text-6xl font-black mb-6 tabular-nums">{Math.floor(distance)}m</div>
            
            <div className="bg-white/5 p-4 rounded-xl mb-8 border border-white/5">
              <div className="text-slate-400 text-sm uppercase font-bold tracking-widest mb-1">Personal Best</div>
              <div className="text-2xl font-bold text-yellow-400">{highScore}m</div>
            </div>

            <button
              onClick={resetGame}
              className="w-full bg-slate-700 hover:bg-slate-600 py-4 rounded-xl font-bold text-xl flex items-center justify-center gap-3 transition-colors group"
            >
              <RotateCcw className="group-hover:rotate-180 transition-transform duration-500" />
              TRY AGAIN
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Overlay;
