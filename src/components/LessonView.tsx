import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { AICharacter } from './AICharacter';
import { Play, ArrowRight, Volume2 } from 'lucide-react';
import Markdown from 'react-markdown';
import { generateSpeech } from '../services/gemini';
import { playBase64Audio } from '../utils/audio';
import { cn, stripMarkdown } from '../utils';

interface LessonViewProps {
  subject: string;
  content: string;
  teacher: any;
  onStartQuiz: () => void;
}

export const LessonView: React.FC<LessonViewProps> = ({ subject, content, teacher, onStartQuiz }) => {
  const [isPlaying, setIsPlaying] = useState(false);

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
        // Fallback to basic Audio element with generic mime type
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

  useEffect(() => {
    speak(content);
  }, [content]);

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-8 flex flex-col items-center gap-12">
      <div className="text-center space-y-3">
        <h2 className="text-5xl font-black font-display text-slate-900 tracking-tight">{subject} Lesson</h2>
        <p className="text-slate-500 text-lg font-medium">Learning with {teacher.name}</p>
      </div>

      <div className="grid lg:grid-cols-[1fr_1.5fr] gap-12 items-start w-full">
        <div className="flex flex-col items-center gap-6 sticky top-8">
          <div className="relative w-full aspect-square bg-slate-900 rounded-[3rem] border-2 border-white/10 overflow-hidden shadow-2xl group">
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
            <div className="absolute top-6 left-6 z-20 flex items-center gap-3 bg-black/20 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/10">
              <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.5)]" />
              <span className="text-white text-[10px] font-black uppercase tracking-[0.2em]">Live Lesson</span>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <AICharacter config={teacher} mood={isPlaying ? "talking" : "happy"} size="lg" />
            </div>
            <div className="absolute bottom-8 left-8 z-20">
              <p className="text-white font-black text-xl font-display">{teacher.name}</p>
              <p className="text-white/60 text-xs font-bold uppercase tracking-widest">AI Virtual Teacher</p>
            </div>
          </div>
          
          <button 
            onClick={() => speak(content)}
            disabled={isPlaying}
            className={cn(
              "cartoon-button flex items-center gap-3 py-4 px-10 shadow-xl transition-all",
              isPlaying ? "bg-slate-100 text-slate-400" : "bg-amber-400 text-white shadow-amber-200"
            )}
          >
            <Volume2 className={cn("w-5 h-5", isPlaying && "animate-pulse")} /> 
            <span className="font-bold text-lg">{isPlaying ? "Speaking..." : "Listen Again"}</span>
          </button>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="cartoon-card p-10 sm:p-16 bg-white relative overflow-hidden min-h-[500px] flex flex-col justify-between"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32" />
          
          <div className="prose prose-2xl prose-slate leading-relaxed relative z-10 font-medium text-slate-700">
            <Markdown>{content}</Markdown>
          </div>
          
          <div className="mt-16 flex justify-end relative z-10">
            <button 
              onClick={onStartQuiz}
              className="cartoon-button bg-primary text-white flex items-center gap-3 group py-4 px-12 shadow-xl shadow-primary/20"
            >
              <span className="font-bold text-xl">Start Quiz</span>
              <ArrowRight className="group-hover:translate-x-2 transition-transform w-6 h-6" />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
