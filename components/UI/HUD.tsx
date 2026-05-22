
import React from 'react';
import { useGameStore } from '../../store';
import { Trophy, Coins, Zap } from 'lucide-react';

const HUD: React.FC = () => {
  const score = useGameStore((state) => state.score);
  const coins = useGameStore((state) => state.coins);
  const distance = useGameStore((state) => state.distance);
  const speed = useGameStore((state) => state.speed);

  return (
    <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start pointer-events-none text-white drop-shadow-lg">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
          <Trophy size={18} className="text-yellow-400" />
          <span className="font-bold text-xl tabular-nums">{Math.floor(distance).toLocaleString()}m</span>
        </div>
        <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 w-fit">
          <Zap size={16} className="text-blue-400" />
          <span className="text-sm font-medium">{Math.floor(speed)} km/h</span>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
        <Coins size={18} className="text-yellow-500" />
        <span className="font-bold text-xl tabular-nums">{coins}</span>
      </div>
    </div>
  );
};

export default HUD;
