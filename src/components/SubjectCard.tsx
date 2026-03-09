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
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "cartoon-card p-6 flex flex-col items-center gap-4 w-full text-center",
        color
      )}
    >
      <div className="p-4 bg-white rounded-2xl border-4 border-slate-900">
        {icon}
      </div>
      <h3 className="text-xl font-bold font-display">{subject}</h3>
    </motion.button>
  );
};

export const SUBJECT_CONFIG = [
  { name: 'English', icon: <Book className="w-8 h-8" />, color: 'bg-blue-400' },
  { name: 'Science', icon: <FlaskConical className="w-8 h-8" />, color: 'bg-green-400' },
  { name: 'Arithmetic', icon: <Calculator className="w-8 h-8" />, color: 'bg-orange-400' },
  { name: 'Art', icon: <Palette className="w-8 h-8" />, color: 'bg-pink-400' },
  { name: 'Culture', icon: <Globe className="w-8 h-8" />, color: 'bg-nigeria-green text-white' },
];
