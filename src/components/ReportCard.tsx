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
    <div className="max-w-2xl mx-auto p-6">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="cartoon-card p-8 bg-white flex flex-col items-center gap-6"
      >
        <div className="relative w-48 h-48 bg-slate-900 rounded-3xl border-8 border-slate-800 overflow-hidden shadow-xl">
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
          <div className="absolute inset-0 flex items-center justify-center">
            <AICharacter config={teacher} mood={isPlaying ? "talking" : "celebrating"} size="md" />
          </div>
          <div className="absolute -top-4 -right-4 bg-accent border-4 border-slate-900 rounded-full p-3 rotate-12 z-20">
            <Trophy className="w-8 h-8 text-slate-900" />
          </div>
        </div>

        <h2 className="text-4xl font-bold font-display text-center">Learning Report</h2>
        
        <div className="flex gap-2">
          {[...Array(5)].map((_, i) => (
            <Star 
              key={i} 
              className={cn(
                "w-8 h-8",
                i < Math.round(percentage / 20) ? "text-yellow-400 fill-yellow-400" : "text-slate-200"
              )} 
            />
          ))}
        </div>

        <div className="text-center">
          <p className="text-5xl font-bold text-primary mb-2">{score} / {total}</p>
          <p className="text-xl text-slate-500 font-medium">Questions Correct</p>
        </div>

        <div className="grid grid-cols-3 gap-4 w-full">
          <div className="cartoon-card p-4 bg-blue-50 border-blue-200 text-center">
            <p className="text-[10px] text-blue-500 uppercase font-bold mb-1">Confidence</p>
            <p className="text-xl font-bold">{avgConfidence}%</p>
          </div>
          <div className="cartoon-card p-4 bg-purple-50 border-purple-200 text-center">
            <p className="text-[10px] text-purple-500 uppercase font-bold mb-1">Emotion</p>
            <p className="text-xl font-bold capitalize">{primaryEmotion}</p>
          </div>
          <div className="cartoon-card p-4 bg-green-50 border-green-200 text-center">
            <p className="text-[10px] text-green-500 uppercase font-bold mb-1">Smart Score</p>
            <p className="text-xl font-bold">{smartScore}</p>
          </div>
        </div>

        <div className="cartoon-card p-6 bg-secondary/10 border-secondary w-full">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-xl flex items-center gap-2">
              {teacher.name}'s Feedback
            </h3>
            <button 
              onClick={() => speak(feedback)}
              disabled={isPlaying}
              className={cn(
                "p-2 rounded-full border-2 border-slate-900 transition-colors",
                isPlaying ? "bg-slate-100" : "bg-accent hover:bg-accent/80"
              )}
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
          <div className="prose prose-slate">
            <Markdown>{feedback}</Markdown>
          </div>
        </div>

        <div className="flex gap-4 w-full">
          <button 
            onClick={onRestart}
            className="cartoon-button bg-white flex-1 flex items-center justify-center gap-2"
          >
            <RotateCcw /> Try Again
          </button>
          <button 
            onClick={onHome}
            className="cartoon-button bg-primary text-white flex-1 flex items-center justify-center gap-2"
          >
            <ArrowLeft /> Back to Subjects
          </button>
        </div>
      </motion.div>
    </div>
  );
};
