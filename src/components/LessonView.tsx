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
    <div className="max-w-4xl mx-auto p-6 flex flex-col items-center gap-8">
      <div className="text-center space-y-2">
        <h2 className="text-4xl font-bold font-display">{subject} Lesson</h2>
        <p className="text-slate-500 font-medium">Learning with {teacher.name}</p>
      </div>

      <div className="grid md:grid-cols-[1fr_2fr] gap-12 items-center w-full">
        <div className="flex flex-col items-center gap-4">
          <div className="relative w-full aspect-square bg-slate-900 rounded-3xl border-8 border-slate-800 overflow-hidden shadow-2xl group">
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
            <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              <span className="text-white text-xs font-bold uppercase tracking-widest">Live Lesson</span>
            </div>
            <div className="absolute inset-0 flex items-center justify-center">
              <AICharacter config={teacher} mood={isPlaying ? "talking" : "happy"} size="lg" />
            </div>
            <div className="absolute bottom-4 left-4 z-20">
              <p className="text-white font-bold text-sm">{teacher.name}</p>
              <p className="text-white/60 text-xs">AI Virtual Teacher</p>
            </div>
          </div>
          
          <button 
            onClick={() => speak(content)}
            disabled={isPlaying}
            className={cn(
              "cartoon-button flex items-center gap-2",
              isPlaying ? "bg-slate-100" : "bg-accent"
            )}
          >
            <Volume2 /> {isPlaying ? "Speaking..." : "Listen Again"}
          </button>
        </div>

        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="cartoon-card p-8 bg-white relative"
        >
          <div className="prose prose-xl prose-slate leading-relaxed">
            <Markdown>{content}</Markdown>
          </div>
          
          <div className="mt-8 flex justify-end">
            <button 
              onClick={onStartQuiz}
              className="cartoon-button bg-primary text-white flex items-center gap-2 group"
            >
              Start Quiz <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
