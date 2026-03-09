import React from 'react';
import { motion } from 'motion/react';
import { Achievement } from '../types';
import { Trophy, Lock } from 'lucide-react';
import { cn } from '../utils';

interface AchievementBoardProps {
  achievements: Achievement[];
}

export const AchievementBoard: React.FC<AchievementBoardProps> = ({ achievements }) => {
  return (
    <div className="cartoon-card p-6 bg-white">
      <h3 className="font-bold text-xl mb-6 flex items-center gap-2">
        <Trophy className="text-yellow-500" /> Achievements
      </h3>
      <div className="grid grid-cols-2 gap-4">
        {achievements.map((a) => (
          <div
            key={a.id}
            className={cn(
              "p-4 rounded-2xl border-4 flex items-center gap-4 transition-all",
              a.unlockedAt ? "border-slate-900 bg-accent/10" : "border-slate-100 bg-slate-50 opacity-60"
            )}
          >
            <div className="text-3xl">
              {a.unlockedAt ? a.icon : <Lock className="w-8 h-8 text-slate-300" />}
            </div>
            <div>
              <h4 className="font-bold text-sm">{a.title}</h4>
              <p className="text-xs text-slate-500">{a.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
