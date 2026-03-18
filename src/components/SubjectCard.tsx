import React from 'react';
import { motion } from 'motion/react';
import { Book, FlaskConical, Calculator, Palette, Globe } from 'lucide-react';
import { cn } from '../utils';

interface SubjectCardProps {
  subject: string;
  icon: React.ReactNode;
  color: string;
  onClick: () => void;
}

export const SubjectCard: React.FC<SubjectCardProps> = ({ subject, icon, color, onClick }) => {
  return (
    <motion.button
      whileHover={{ y: -8 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        "cartoon-card p-8 flex flex-col items-center gap-6 w-full text-center group relative overflow-hidden",
        color
      )}
    >
      <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-8 -mt-8 transition-transform group-hover:scale-150" />
      
      <div className="p-5 bg-white rounded-3xl border-2 border-slate-100 shadow-sm group-hover:rotate-6 transition-transform">
        <div className="w-10 h-10 flex items-center justify-center [&>svg]:w-full [&>svg]:h-full">
          {icon}
        </div>
      </div>
      
      <div className="space-y-1">
        <h3 className="text-2xl font-bold font-display">{subject}</h3>
        <p className="text-xs font-medium opacity-70 uppercase tracking-widest">Explore Lesson</p>
      </div>
    </motion.button>
  );
};

export const SUBJECT_CONFIG = [
  { name: 'English', icon: <Book />, color: 'bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100' },
  { name: 'Science', icon: <FlaskConical />, color: 'bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100' },
  { name: 'Arithmetic', icon: <Calculator />, color: 'bg-orange-50 text-orange-600 border-orange-100 hover:bg-orange-100' },
  { name: 'Art', icon: <Palette />, color: 'bg-pink-50 text-pink-600 border-pink-100 hover:bg-pink-100' },
  { name: 'Culture', icon: <Globe />, color: 'bg-green-50 text-nigeria-green border-green-100 hover:bg-green-100' },
];
