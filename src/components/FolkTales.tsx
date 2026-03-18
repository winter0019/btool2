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
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black font-display flex items-center gap-4 text-slate-900">
            <div className="p-2.5 bg-primary/10 rounded-2xl border border-primary/10">
              <BookOpen className="text-primary w-8 h-8" />
            </div>
            Nigerian Folk Tales
          </h2>
          <p className="text-slate-500 text-lg font-medium mt-2">Listen to stories from our ancestors and learn great lessons.</p>
        </div>
        <div className="bg-white px-6 py-2.5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3">
          <Sparkles className="text-amber-500 w-5 h-5" />
          <span className="text-sm font-black text-slate-700 uppercase tracking-widest">{FOLK_TALES.length} Stories Available</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {FOLK_TALES.map((story) => (
          <motion.button
            key={story.id}
            whileHover={{ y: -12 }}
            onClick={() => setSelectedStory(story)}
            className="cartoon-card p-0 bg-white overflow-hidden group text-left border-slate-100 hover:border-primary/20 transition-all hover:shadow-2xl"
          >
            <div className="aspect-video relative overflow-hidden">
              <img 
                src={story.image} 
                alt={story.title} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-60" />
              <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-4 py-1.5 rounded-xl shadow-sm border border-white/20 text-[10px] font-black uppercase tracking-[0.2em] text-slate-800">
                {story.origin}
              </div>
            </div>
            <div className="p-8">
              <h3 className="text-2xl font-black font-display mb-3 group-hover:text-primary transition-colors text-slate-900 leading-tight">{story.title}</h3>
              <p className="text-slate-500 font-medium line-clamp-2 mb-6 leading-relaxed">{story.summary}</p>
              <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                <span className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2">
                  <History size={16} /> Traditional Story
                </span>
                <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all group-hover:rotate-12">
                  <ChevronRight size={20} />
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
