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
    <div className="max-w-4xl mx-auto p-6">
      <div className="cartoon-card p-8 bg-white">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold font-display mb-2">Welcome to NaijaSmart!</h2>
          <p className="text-slate-500">Let's set up your profile and create your AI Teacher.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-start">
          <div className="space-y-8">
            {/* Student Name */}
            <div className="space-y-2">
              <label className="font-bold text-lg flex items-center gap-2">
                <User className="w-5 h-5" /> What is your name?
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Enter your name..."
                className="w-full p-4 border-4 border-slate-900 rounded-2xl text-xl font-bold focus:outline-none focus:ring-4 focus:ring-primary/20"
              />
            </div>

            {/* Teacher Name */}
            <div className="space-y-2">
              <label className="font-bold text-lg">Teacher's Name</label>
              <input
                type="text"
                value={avatar.name}
                onChange={(e) => setAvatar({ ...avatar, name: e.target.value })}
                className="w-full p-4 border-4 border-slate-900 rounded-2xl text-xl font-bold focus:outline-none focus:ring-4 focus:ring-secondary/20"
              />
            </div>

            {/* Gele Color */}
            <div className="space-y-2">
              <label className="font-bold text-lg">Gele Color</label>
              <div className="flex flex-wrap gap-3">
                {GELE_COLORS.map(color => (
                  <button
                    key={color}
                    onClick={() => setAvatar({ ...avatar, geleColor: color })}
                    className={cn(
                      "w-10 h-10 rounded-full border-4 border-slate-900 transition-transform",
                      avatar.geleColor === color ? "scale-125 shadow-lg" : "hover:scale-110"
                    )}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Personality */}
            <div className="space-y-2">
              <label className="font-bold text-lg">Teacher Personality</label>
              <div className="grid grid-cols-2 gap-3">
                {PERSONALITIES.map(p => (
                  <button
                    key={p}
                    onClick={() => setAvatar({ ...avatar, personality: p })}
                    className={cn(
                      "cartoon-button text-sm capitalize",
                      avatar.personality === p ? "bg-accent" : "bg-white"
                    )}
                  >
                    {p.replace(/-/g, ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center gap-8 bg-slate-50 p-8 rounded-3xl border-4 border-dashed border-slate-300">
            <h3 className="font-bold text-xl">Your AI Teacher Preview</h3>
            <AICharacter size="lg" config={avatar} mood="happy" />
            <div className="text-center">
              <p className="text-2xl font-bold font-display">{avatar.name}</p>
              <p className="text-slate-500 capitalize">{avatar.personality.replace(/-/g, ' ')} Teacher</p>
            </div>
            
            <button
              onClick={() => studentName && onSave(studentName, avatar)}
              disabled={!studentName}
              className={cn(
                "cartoon-button w-full flex items-center justify-center gap-2",
                studentName ? "bg-primary text-white" : "bg-slate-200 text-slate-400 cursor-not-allowed"
              )}
            >
              <Save /> Start Learning!
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
