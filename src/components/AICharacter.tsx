import React from 'react';
import { motion } from 'motion/react';
import { TeacherAvatar } from '../types';
import { cn } from '../utils';

interface AICharacterProps {
  mood?: 'happy' | 'thinking' | 'talking' | 'celebrating';
  size?: 'sm' | 'md' | 'lg';
  config?: TeacherAvatar;
}

export const AICharacter: React.FC<AICharacterProps> = ({ 
  mood = 'happy', 
  size = 'md',
  config = {
    geleColor: '#FF6B6B',
    skinColor: '#4ECDC4',
    accessory: 'none'
  } as TeacherAvatar
}) => {
  const sizeClasses = {
    sm: 'w-24 h-24',
    md: 'w-48 h-48',
    lg: 'w-64 h-64',
  };

  const getMoodStyles = () => {
    switch (mood) {
      case 'celebrating':
        return {
          y: [0, -20, 0],
          rotate: [0, 5, -5, 0],
          scale: [1, 1.1, 1]
        };
      case 'talking':
        return {
          y: [0, -5, 0],
          scale: [1, 1.02, 1]
        };
      case 'thinking':
        return {
          rotate: [0, 2, -2, 0],
          x: [0, 2, -2, 0]
        };
      default:
        return {
          y: [0, -10, 0],
        };
    }
  };

  return (
    <motion.div 
      className={cn("relative flex items-center justify-center", sizeClasses[size])}
      animate={getMoodStyles()}
      transition={{
        duration: mood === 'talking' ? 0.5 : 3,
        repeat: Infinity,
        ease: "easeInOut"
      }}
    >
      {/* Simple Cartoon Character */}
      <div 
        className="relative w-full h-full rounded-full border-4 border-slate-900 overflow-hidden flex flex-col items-center justify-end"
        style={{ backgroundColor: config.skinColor }}
      >
        {/* Face */}
        <div className="absolute top-1/4 w-3/4 h-1/2 flex flex-col items-center">
          <div className="flex gap-4 mb-2">
            {/* Eyes */}
            <motion.div 
              className="w-4 h-4 bg-slate-900 rounded-full"
              animate={mood === 'thinking' ? { scaleY: 0.2 } : { scaleY: 1 }}
            />
            <motion.div 
              className="w-4 h-4 bg-slate-900 rounded-full"
              animate={mood === 'thinking' ? { scaleY: 0.2 } : { scaleY: 1 }}
            />
          </div>
          {/* Mouth */}
          <motion.div 
            className="w-8 h-4 border-b-4 border-slate-900 rounded-full"
            animate={mood === 'talking' ? { scaleY: [1, 0.5, 1], height: [4, 8, 4] } : { scaleY: 1 }}
            transition={mood === 'talking' ? { repeat: Infinity, duration: 0.2 } : {}}
          />
          
          {/* Accessory: Glasses */}
          {config.accessory === 'glasses' && (
            <div className="absolute top-0 w-full flex justify-center gap-2">
              <div className="w-6 h-6 border-2 border-slate-900 rounded-full" />
              <div className="w-6 h-6 border-2 border-slate-900 rounded-full" />
            </div>
          )}
        </div>
        
        {/* Traditional Headtie (Gele) */}
        <div 
          className="absolute top-0 w-full h-1/3 border-b-4 border-slate-900" 
          style={{ backgroundColor: config.geleColor }}
        />
      </div>
      
      {/* Speech Bubble Tail if talking */}
      {mood === 'talking' && (
        <motion.div 
          className="absolute -top-4 -right-4 w-8 h-8 bg-white border-4 border-slate-900 rotate-45"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />
      )}
    </motion.div>
  );
};
