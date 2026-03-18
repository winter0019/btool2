import React, { useState } from 'react';
import { motion } from 'motion/react';
import { TeacherAvatar, DEFAULT_TEACHER } from '../types';
import { AICharacter } from './AICharacter';
import { Sparkles, Save, User } from 'lucide-react';
import { cn } from '../utils';

interface AvatarCustomizerProps {
  onSave: (name: string, avatar: TeacherAvatar) => void;
}

export const AvatarCustomizer: React.FC<AvatarCustomizerProps> = ({ onSave }) => {
  const [studentName, setStudentName] = useState('');
  const [avatar, setAvatar] = useState<TeacherAvatar>(DEFAULT_TEACHER);

  const GELE_COLORS = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#008751', '#9333ea', '#f97316'];
  const SKIN_COLORS = ['#4ECDC4', '#FFD93D', '#FF8B13', '#6B4F4F', '#A0522D'];
  const PERSONALITIES = ['cheerful', 'strict-but-kind', 'energetic', 'calm'];

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-8">
      <div className="cartoon-card p-10 sm:p-14 bg-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32" />
        
        <div className="text-center mb-12 relative z-10">
          <h2 className="text-5xl font-black font-display mb-4 text-slate-900 tracking-tight">Welcome to NaijaSmart!</h2>
          <p className="text-slate-500 font-medium text-lg">Let's set up your profile and create your AI Teacher.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-16 items-start relative z-10">
          <div className="space-y-10">
            {/* Student Name */}
            <div className="space-y-3">
              <label className="font-black text-slate-900 uppercase tracking-widest text-xs flex items-center gap-2">
                <User className="w-4 h-4 text-primary" /> What is your name?
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter your name..."
                className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl text-xl font-bold focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/30 transition-all"
              />
            </div>

            {/* Teacher Name */}
            <div className="space-y-3">
              <label className="font-black text-slate-900 uppercase tracking-widest text-xs">Teacher's Name</label>
              <input
                type="text"
                value={avatar.name}
                onChange={(e) => setAvatar({ ...avatar, name: e.target.value })}
                className="w-full p-5 bg-slate-50 border-2 border-slate-100 rounded-2xl text-xl font-bold focus:outline-none focus:ring-4 focus:ring-secondary/10 focus:border-secondary/30 transition-all"
              />
            </div>

            {/* Gele Color */}
            <div className="space-y-4">
              <label className="font-black text-slate-900 uppercase tracking-widest text-xs">Gele Color</label>
              <div className="flex flex-wrap gap-4">
                {GELE_COLORS.map(color => (
                  <button
                    key={color}
                    onClick={() => setAvatar({ ...avatar, geleColor: color })}
                    className={cn(
                      "w-12 h-12 rounded-2xl border-4 transition-all shadow-sm",
                      avatar.geleColor === color 
                        ? "scale-110 border-white ring-4 ring-slate-900/5 shadow-lg" 
                        : "border-transparent hover:scale-105"
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Personality */}
            <div className="space-y-4">
              <label className="font-black text-slate-900 uppercase tracking-widest text-xs">Teacher Personality</label>
              <div className="grid grid-cols-2 gap-4">
                {PERSONALITIES.map(p => (
                  <button
                    key={p}
                    onClick={() => setAvatar({ ...avatar, personality: p })}
                    className={cn(
                      "cartoon-button py-4 text-sm font-black uppercase tracking-widest transition-all",
                      avatar.personality === p 
                        ? "bg-amber-400 text-white border-amber-500 shadow-lg shadow-amber-200" 
                        : "bg-white text-slate-400 border-slate-100 hover:border-slate-200"
                    )}
                  >
                    {p.replace(/-/g, ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-10 bg-slate-50 p-12 rounded-[3rem] border-2 border-dashed border-slate-200 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-32 h-32 bg-white/50 rounded-full -ml-16 -mt-16" />
            
            <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs relative z-10">Teacher Preview</h3>
            
            <div className="relative z-10 scale-110">
              <AICharacter size="lg" config={avatar} mood="happy" />
            </div>

            <div className="text-center relative z-10">
              <p className="text-3xl font-black font-display text-slate-900 tracking-tight">{avatar.name}</p>
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] mt-1">{avatar.personality.replace(/-/g, ' ')} Teacher</p>
            </div>
            
            <button
              onClick={() => studentName && onSave(studentName, avatar)}
              disabled={!studentName}
              className={cn(
                "cartoon-button w-full py-5 flex items-center justify-center gap-3 relative z-10 shadow-xl transition-all",
                studentName 
                  ? "bg-primary text-white border-primary/20 shadow-primary/20 hover:scale-105 active:scale-95" 
                  : "bg-slate-200 text-slate-400 border-slate-300 cursor-not-allowed shadow-none"
              )}
            >
              <Save className="w-5 h-5" /> <span className="font-black text-lg">Start Learning!</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
