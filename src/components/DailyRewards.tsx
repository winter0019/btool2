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
    <div className="cartoon-card p-8 bg-white relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full -mr-16 -mt-16" />
      
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-8 relative z-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100">
            <Calendar className="w-8 h-8 text-amber-600" />
          </div>
          <div>
            <h3 className="font-bold text-xl font-display">Daily Rewards</h3>
            <p className="text-sm font-medium text-slate-500 flex items-center gap-1">
              <span className="text-orange-500">🔥</span> {streak} Day Streak!
            </p>
          </div>
        </div>
        {!claimed ? (
          <button
            onClick={onClaim}
            className="cartoon-button bg-primary text-white text-base py-2.5 px-8 w-full sm:w-auto"
          >
            Claim Today
          </button>
        ) : (
          <div className="bg-emerald-50 text-emerald-600 px-6 py-2.5 rounded-2xl border border-emerald-100 font-bold text-sm flex items-center gap-2">
            <CheckCircle2 size={18} /> Claimed
          </div>
        )}
      </div>

      <div className="grid grid-cols-5 gap-3 relative z-10">
        {rewards.map((r) => (
          <div
            key={r.day}
            className={cn(
              "flex flex-col items-center gap-3 p-3 rounded-2xl border-2 transition-all",
              streak >= r.day 
                ? "border-amber-200 bg-amber-50 shadow-sm" 
                : "border-slate-100 bg-slate-50 opacity-60"
            )}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Day {r.day}</span>
            <div className="relative">
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                streak >= r.day ? "bg-white shadow-sm" : "bg-slate-100"
              )}>
                <Gift className={cn("w-6 h-6", streak >= r.day ? "text-primary" : "text-slate-400")} />
              </div>
              {streak >= r.day && claimed && (
                <div className="absolute -top-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 text-xs font-bold text-slate-700">
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
              {r.stars}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
