import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FolkTable } from '../data/folktales';
import { AICharacter } from './AICharacter';
import { generateSpeech } from '../services/gemini';
import { playBase64Audio } from '../utils/audio';
import { stripMarkdown, cn } from '../utils';
import { ArrowRight, ArrowLeft, Volume2, Sparkles, Heart, BookOpen } from 'lucide-react';
import confetti from 'canvas-confetti';

interface StoryViewerProps {
  story: FolkTable;
  teacher: any;
  onClose: () => void;
}

export const StoryViewer: React.FC<StoryViewerProps> = ({ story, teacher, onClose }) => {
  const [currentSegment, setCurrentSegment] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showMoral, setShowMoral] = useState(false);

  const speak = async (text: string) => {
    if (isPlaying) return;
    setIsPlaying(true);
    
    const cleanText = stripMarkdown(text);
    const base64Audio = await generateSpeech(cleanText, teacher.personality, 'warm');
    
    if (base64Audio) {
      try {
        await playBase64Audio(base64Audio);
        setIsPlaying(false);
      } catch (e) {
        fallbackToBrowserTTS(cleanText);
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
    speak(story.content[currentSegment]);
  }, [currentSegment]);

  const handleNext = () => {
    if (currentSegment < story.content.length - 1) {
      setCurrentSegment(prev => prev + 1);
    } else {
      setShowMoral(true);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/95 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white w-full max-w-6xl rounded-[3.5rem] border-2 border-white/20 overflow-hidden shadow-2xl grid md:grid-cols-[1fr_1.5fr] h-[90vh] relative"
      >
        {/* Left Side: Teacher & Visuals */}
        <div className="bg-primary/5 p-10 flex flex-col items-center justify-between border-r border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full -ml-32 -mt-32" />
          
          <div className="text-center relative z-10">
            <span className="bg-white px-5 py-1.5 rounded-full shadow-sm border border-slate-100 text-[10px] font-black uppercase tracking-[0.2em] text-primary">
              {story.origin} Folk Tale
            </span>
            <h2 className="text-3xl font-black font-display mt-6 text-slate-900 leading-tight">{story.title}</h2>
          </div>

          <div className="relative w-full aspect-square max-w-[320px] z-10">
            <div className="absolute inset-0 bg-primary/5 rounded-full animate-pulse" />
            <AICharacter 
              config={teacher} 
              mood={isPlaying ? 'talking' : 'happy'} 
              size="lg" 
            />
            <motion.div 
              animate={isPlaying ? { y: [0, -5, 0] } : {}}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-white px-8 py-3 rounded-2xl shadow-xl border border-slate-100 whitespace-nowrap"
            >
              <p className="font-bold text-sm text-slate-700">"{teacher.name} is narrating..."</p>
            </motion.div>
          </div>

          <button 
            onClick={onClose}
            className="cartoon-button bg-slate-100 text-slate-500 hover:bg-slate-200 py-3 px-8 relative z-10"
          >
            Close Story
          </button>
        </div>

        {/* Right Side: Content */}
        <div className="p-10 md:p-16 flex flex-col justify-between overflow-y-auto bg-white">
          <AnimatePresence mode="wait">
            {!showMoral ? (
              <motion.div 
                key={currentSegment}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-10"
              >
                <div className="relative aspect-video rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-2xl group">
                  <img 
                    src={story.image} 
                    alt={story.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-40" />
                </div>

                <div className="bg-slate-50/50 p-10 rounded-[3rem] border border-slate-100 relative shadow-inner">
                  <div className="absolute -top-5 -left-5 bg-amber-400 p-4 rounded-2xl shadow-lg shadow-amber-200">
                    <BookOpen className="text-white w-6 h-6" />
                  </div>
                  <p className="text-2xl md:text-3xl font-medium leading-relaxed text-slate-800 italic font-serif">
                    "{story.content[currentSegment]}"
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center h-full text-center space-y-10"
              >
                <div className="w-28 h-28 bg-rose-50 rounded-full flex items-center justify-center border border-rose-100 shadow-xl shadow-rose-100/50 animate-bounce">
                  <Heart className="text-rose-500 w-14 h-14 fill-rose-500" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-4xl font-black font-display text-slate-900">The Moral of the Story</h3>
                  <div className="bg-rose-50/50 p-10 rounded-[3rem] border-2 border-dashed border-rose-200 shadow-inner">
                    <p className="text-3xl font-black text-rose-600 leading-tight">"{story.moral}"</p>
                  </div>
                </div>
                <p className="text-slate-500 text-lg font-medium max-w-md leading-relaxed">
                  Did you enjoy this {story.origin} story? Every story has a lesson to help us grow!
                </p>
                <button 
                  onClick={onClose}
                  className="cartoon-button bg-primary text-white text-xl px-16 py-4 shadow-xl shadow-primary/30"
                >
                  I Learned Something!
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {!showMoral && (
            <div className="flex flex-col sm:flex-row justify-between items-center gap-6 mt-12 pt-8 border-t border-slate-50">
              <div className="flex gap-3">
                {story.content.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-2.5 rounded-full transition-all duration-500 ${i === currentSegment ? 'w-12 bg-primary shadow-sm shadow-primary/30' : 'w-2.5 bg-slate-100'}`} 
                  />
                ))}
              </div>
              
              <div className="flex gap-4 w-full sm:w-auto">
                <button 
                  onClick={() => speak(story.content[currentSegment])}
                  disabled={isPlaying}
                  className="p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-md transition-all group disabled:opacity-50"
                >
                  <Volume2 className={cn("w-6 h-6 transition-colors", isPlaying ? 'animate-pulse text-primary' : 'text-slate-500 group-hover:text-slate-700')} />
                </button>
                <button 
                  onClick={handleNext}
                  className="cartoon-button bg-primary text-white flex items-center justify-center gap-3 flex-1 sm:flex-none px-10 py-4 shadow-lg shadow-primary/20"
                >
                  <span className="font-bold text-lg">
                    {currentSegment === story.content.length - 1 ? 'Finish Story' : 'Next Part'}
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
