import React from 'react';
import { motion } from 'motion/react';
import { Gift, Star, Calendar, CheckCircle2 } from 'lucide-react';
import { cn } from '../utils';

interface DailyRewardsProps {
  streak: number;
  onClaim: () => void;
  claimed: boolean;
}

export const DailyRewards: React.FC<DailyRewardsProps> = ({ streak, onClaim, claimed }) => {
  const rewards = [
    { day: 1, stars: 10 },
    { day: 2, stars: 20 },
    { day: 3, stars: 50 },
    { day: 4, stars: 100 },
    { day: 5, stars: 250 },
  ];

  return (
    <div className="cartoon-card p-6 bg-white">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent rounded-xl border-2 border-slate-900">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Daily Rewards</h3>
            <p className="text-sm text-slate-500">{streak} Day Streak! 🔥</p>
          </div>
        </div>
        {!claimed && (
          <button
            onClick={onClaim}
            className="cartoon-button bg-primary text-white text-sm py-2"
          >
            Claim Today
          </button>
        )}
      </div>

      <div className="grid grid-cols-5 gap-2">
        {rewards.map((r) => (
          <div
            key={r.day}
            className={cn(
              "flex flex-col items-center gap-2 p-2 rounded-xl border-2 transition-all",
              streak >= r.day ? "border-slate-900 bg-accent/20" : "border-slate-200 bg-slate-50 opacity-50"
            )}
          >
            <span className="text-xs font-bold">Day {r.day}</span>
            <div className="relative">
              <Gift className={cn("w-6 h-6", streak >= r.day ? "text-primary" : "text-slate-300")} />
              {streak >= r.day && claimed && (
                <CheckCircle2 className="absolute -top-1 -right-1 w-4 h-4 text-green-500 bg-white rounded-full" />
              )}
            </div>
            <div className="flex items-center gap-1 text-xs font-bold">
              <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
              {r.stars}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
