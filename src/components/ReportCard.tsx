import React from 'react';
import { motion } from 'motion/react';
import { AICharacter } from './AICharacter';
import { Trophy, Star, ArrowLeft, RotateCcw, Volume2 } from 'lucide-react';
import Markdown from 'react-markdown';
import { generateSpeech } from '../services/gemini';
import { playBase64Audio } from '../utils/audio';
import { cn, stripMarkdown } from '../utils';

interface ReportCardProps {
  score: number;
  total: number;
  feedback: string;
  teacher: any;
  smartScore?: number;
  avgConfidence?: number;
  primaryEmotion?: string;
  onRestart: () => void;
  onHome: () => void;
}

export const ReportCard: React.FC<ReportCardProps> = ({ 
  score, 
  total, 
  feedback, 
  teacher, 
  smartScore = 0,
  avgConfidence = 70,
  primaryEmotion = "Happy",
  onRestart, 
  onHome 
}) => {
  const [isPlaying, setIsPlaying] = React.useState(false);
  const percentage = (score / total) * 100;

  const speak = async (text: string, mood: string = 'warm') => {
    if (isPlaying) return;
    setIsPlaying(true);
    
    const cleanText = stripMarkdown(text);
    const base64Audio = await generateSpeech(cleanText, teacher.personality, mood);
    
    if (base64Audio) {
      try {
        await playBase64Audio(base64Audio);
        setIsPlaying(false);
      } catch (e) {
        console.error('Web Audio API failed, falling back to basic Audio element', e);
        const audio = new Audio(`data:audio/wav;base64,${base64Audio}`);
        audio.onended = () => setIsPlaying(false);
        audio.onerror = () => {
          console.error('Audio element failed, falling back to browser TTS');
          fallbackToBrowserTTS(cleanText);
        };
        audio.play().catch(() => fallbackToBrowserTTS(cleanText));
      }
    } else {
      fallbackToBrowserTTS(cleanText);
    }
  };

  const fallbackToBrowserTTS = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.onend = () => setIsPlaying(false);
    window.speechSynthesis.speak(utterance);
  };

  React.useEffect(() => {
    speak(feedback, percentage > 70 ? 'excited' : 'warm');
  }, [feedback]);
  
  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-8">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="cartoon-card p-10 sm:p-14 bg-white flex flex-col items-center gap-10 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-64 h-64 bg-slate-50 rounded-full -ml-32 -mt-32" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mb-32" />

        <div className="relative w-56 h-56 bg-slate-900 rounded-[3rem] border-2 border-white/10 overflow-hidden shadow-2xl z-10">
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
          <div className="absolute inset-0 flex items-center justify-center">
            <AICharacter config={teacher} mood={isPlaying ? "talking" : "celebrating"} size="md" />
          </div>
          <motion.div 
            initial={{ rotate: 0, scale: 0 }}
            animate={{ rotate: 12, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring' }}
            className="absolute -top-4 -right-4 bg-amber-400 border-4 border-white rounded-2xl p-4 shadow-xl z-20"
          >
            <Trophy className="w-10 h-10 text-white" />
          </motion.div>
        </div>

        <div className="text-center space-y-2 z-10">
          <h2 className="text-5xl font-black font-display text-slate-900 tracking-tight">Learning Report</h2>
          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Fantastic job on your {teacher.personality} lesson!</p>
        </div>
        
        <div className="flex gap-3 z-10">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 + (i * 0.1) }}
            >
              <Star 
                className={cn(
                  "w-10 h-10 transition-all",
                  i < Math.round(percentage / 20) ? "text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]" : "text-slate-100"
                )} 
              />
            </motion.div>
          ))}
        </div>

        <div className="text-center z-10 bg-slate-50 px-10 py-6 rounded-3xl border border-slate-100 shadow-sm">
          <p className="text-7xl font-black text-primary mb-2 tracking-tighter">{score}<span className="text-slate-400 mx-2">/</span>{total}</p>
          <p className="text-sm text-slate-500 font-black uppercase tracking-widest">Questions Correct</p>
        </div>

        <div className="grid grid-cols-3 gap-6 w-full z-10">
          <div className="cartoon-card p-6 bg-indigo-50 border-indigo-100 text-center shadow-sm">
            <p className="text-[10px] text-indigo-500 uppercase font-black tracking-widest mb-2">Confidence</p>
            <p className="text-2xl font-black text-indigo-900">{avgConfidence}%</p>
          </div>
          <div className="cartoon-card p-6 bg-rose-50 border-rose-100 text-center shadow-sm">
            <p className="text-[10px] text-rose-500 uppercase font-black tracking-widest mb-2">Emotion</p>
            <p className="text-2xl font-black text-rose-900 capitalize">{primaryEmotion}</p>
          </div>
          <div className="cartoon-card p-6 bg-emerald-50 border-emerald-100 text-center shadow-sm">
            <p className="text-[10px] text-emerald-500 uppercase font-black tracking-widest mb-2">Smart Score</p>
            <p className="text-2xl font-black text-emerald-900">{smartScore}</p>
          </div>
        </div>

        <div className="cartoon-card p-10 bg-white border-slate-100 w-full z-10 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16" />
          <div className="flex justify-between items-center mb-6 relative z-10">
            <h3 className="font-black text-2xl text-slate-900 flex items-center gap-3">
              <div className="w-2 h-8 bg-primary rounded-full" />
              {teacher.name}'s Feedback
            </h3>
            <button 
              onClick={() => speak(feedback)}
              disabled={isPlaying}
              className={cn(
                "w-12 h-12 rounded-2xl border-2 transition-all flex items-center justify-center shadow-sm",
                isPlaying 
                  ? "bg-slate-50 border-slate-100 text-slate-300" 
                  : "bg-amber-400 border-amber-500 text-white hover:bg-amber-500 hover:scale-105 active:scale-95"
              )}
            >
              <Volume2 className={cn("w-6 h-6", isPlaying && "animate-pulse")} />
            </button>
          </div>
          <div className="prose prose-slate max-w-none relative z-10">
            <div className="text-slate-600 text-lg font-medium leading-relaxed">
              <Markdown>{feedback}</Markdown>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 w-full z-10">
          <button 
            onClick={onRestart}
            className="cartoon-button bg-white text-slate-600 border-slate-100 flex-1 flex items-center justify-center gap-3 py-5 px-8 hover:bg-slate-50"
          >
            <RotateCcw className="w-5 h-5" /> <span className="font-black">Try Again</span>
          </button>
          <button 
            onClick={onHome}
            className="cartoon-button bg-primary text-white border-primary/20 flex-1 flex items-center justify-center gap-3 py-5 px-8 shadow-lg shadow-primary/20"
          >
            <ArrowLeft className="w-5 h-5" /> <span className="font-black">Back to Subjects</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
