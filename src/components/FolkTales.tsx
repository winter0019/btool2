import React, { useState } from 'react';
import { motion } from 'motion/react';
import { FOLK_TALES, FolkTable } from '../data/folktales';
import { StoryViewer } from './StoryViewer';
import { BookOpen, Sparkles, ChevronRight, History } from 'lucide-react';
import { cn } from '../utils';

interface FolkTalesProps {
  teacher: any;
}

export const FolkTales: React.FC<FolkTalesProps> = ({ teacher }) => {
  const [selectedStory, setSelectedStory] = useState<FolkTable | null>(null);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold font-display flex items-center gap-3">
            <BookOpen className="text-primary" /> Nigerian Folk Tales
          </h2>
          <p className="text-slate-500">Listen to stories from our ancestors and learn great lessons.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-full border-2 border-slate-900 flex items-center gap-2">
          <Sparkles className="text-accent w-4 h-4" />
          <span className="text-sm font-bold">3 Stories Available</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {FOLK_TALES.map((story) => (
          <motion.button
            key={story.id}
            whileHover={{ y: -8 }}
            onClick={() => setSelectedStory(story)}
            className="cartoon-card p-0 bg-white overflow-hidden group text-left"
          >
            <div className="aspect-video relative overflow-hidden">
              <img 
                src={story.image} 
                alt={story.title} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full border-2 border-slate-900 text-[10px] font-bold uppercase tracking-widest">
                {story.origin}
              </div>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{story.title}</h3>
              <p className="text-sm text-slate-500 line-clamp-2 mb-4">{story.summary}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-primary flex items-center gap-1">
                  <History size={14} /> Traditional Story
                </span>
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                  <ChevronRight size={18} />
                </div>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {selectedStory && (
        <StoryViewer 
          story={selectedStory} 
          teacher={teacher} 
          onClose={() => setSelectedStory(null)} 
        />
      )}
    </div>
  );
};
