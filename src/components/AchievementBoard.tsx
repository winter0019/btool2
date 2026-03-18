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
    <div className="cartoon-card p-8 bg-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16" />
      
      <h3 className="font-bold text-2xl font-display mb-8 flex items-center gap-3 relative z-10">
        <div className="p-2 bg-amber-50 rounded-xl border border-amber-100">
          <Trophy className="text-amber-500 w-6 h-6" />
        </div>
        Achievements
      </h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
        {achievements.map((a) => (
          <motion.div
            key={a.id}
            whileHover={a.unlockedAt ? { scale: 1.02 } : {}}
            className={cn(
              "p-5 rounded-3xl border-2 flex items-center gap-5 transition-all",
              a.unlockedAt 
                ? "border-amber-200 bg-amber-50/50 shadow-sm" 
                : "border-slate-100 bg-slate-50/50 opacity-60"
            )}
          >
            <div className={cn(
              "w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm border border-white",
              a.unlockedAt ? "bg-white" : "bg-slate-100"
            )}>
              {a.unlockedAt ? a.icon : <Lock className="w-6 h-6 text-slate-400" />}
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-slate-800">{a.title}</h4>
              <p className="text-xs font-medium text-slate-500 leading-tight">{a.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
