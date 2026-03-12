import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FolkTable } from '../data/folktales';
import { AICharacter } from './AICharacter';
import { generateSpeech } from '../services/gemini';
import { playBase64Audio } from '../utils/audio';
import { stripMarkdown } from '../utils';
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
    <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white w-full max-w-5xl rounded-[3rem] border-8 border-slate-900 overflow-hidden shadow-2xl grid md:grid-cols-[1fr_1.5fr] h-[85vh]"
      >
        {/* Left Side: Teacher & Visuals */}
        <div className="bg-primary/10 p-8 flex flex-col items-center justify-between border-r-4 border-slate-900">
          <div className="text-center">
            <span className="bg-white px-4 py-1 rounded-full border-2 border-slate-900 text-xs font-bold uppercase tracking-widest text-primary">
              {story.origin} Folk Tale
            </span>
            <h2 className="text-2xl font-bold font-display mt-4">{story.title}</h2>
          </div>

          <div className="relative w-full aspect-square max-w-[300px]">
            <AICharacter 
              config={teacher} 
              mood={isPlaying ? 'talking' : 'happy'} 
              size="lg" 
            />
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-white px-6 py-2 rounded-2xl border-4 border-slate-900 shadow-lg whitespace-nowrap">
              <p className="font-bold text-sm">"{teacher.name} is telling a story..."</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="cartoon-button bg-slate-100 text-slate-500 hover:bg-slate-200"
          >
            Close Story
          </button>
        </div>

        {/* Right Side: Content */}
        <div className="p-8 md:p-12 flex flex-col justify-between overflow-y-auto">
          <AnimatePresence mode="wait">
            {!showMoral ? (
              <motion.div 
                key={currentSegment}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="relative aspect-video rounded-3xl border-4 border-slate-900 overflow-hidden shadow-lg">
                  <img 
                    src={story.image} 
                    alt={story.title} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                </div>

                <div className="bg-slate-50 p-8 rounded-[2rem] border-4 border-slate-900 relative">
                  <div className="absolute -top-4 -left-4 bg-accent p-3 rounded-xl border-2 border-slate-900">
                    <BookOpen className="text-white" />
                  </div>
                  <p className="text-xl md:text-2xl font-medium leading-relaxed text-slate-800 italic">
                    "{story.content[currentSegment]}"
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center h-full text-center space-y-8"
              >
                <div className="w-24 h-24 bg-accent/20 rounded-full flex items-center justify-center border-4 border-accent animate-bounce">
                  <Heart className="text-accent w-12 h-12 fill-accent" />
                </div>
                <div>
                  <h3 className="text-3xl font-bold font-display mb-4">The Moral of the Story</h3>
                  <div className="bg-accent/10 p-8 rounded-[2rem] border-4 border-dashed border-accent">
                    <p className="text-2xl font-bold text-accent">"{story.moral}"</p>
                  </div>
                </div>
                <p className="text-slate-500 max-w-md">
                  Did you enjoy this {story.origin} story? Every story has a lesson to help us grow!
                </p>
                <button 
                  onClick={onClose}
                  className="cartoon-button bg-primary text-white text-xl px-12"
                >
                  I Learned Something!
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {!showMoral && (
            <div className="flex justify-between items-center mt-8">
              <div className="flex gap-2">
                {story.content.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-2 rounded-full transition-all ${i === currentSegment ? 'w-8 bg-primary' : 'w-2 bg-slate-200'}`} 
                  />
                ))}
              </div>
              
              <div className="flex gap-4">
                <button 
                  onClick={() => speak(story.content[currentSegment])}
                  disabled={isPlaying}
                  className="p-4 bg-slate-100 rounded-2xl border-2 border-slate-900 hover:bg-slate-200 transition-colors"
                >
                  <Volume2 className={isPlaying ? 'animate-pulse text-primary' : ''} />
                </button>
                <button 
                  onClick={handleNext}
                  className="cartoon-button bg-primary text-white flex items-center gap-2"
                >
                  {currentSegment === story.content.length - 1 ? 'Finish Story' : 'Next Part'} <ArrowRight />
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
