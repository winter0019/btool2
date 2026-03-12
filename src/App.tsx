import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SUBJECT_CONFIG, SubjectCard } from './components/SubjectCard';
import { QuizSession } from './components/QuizSession';
import { ReportCard } from './components/ReportCard';
import { LessonView } from './components/LessonView';
import { AICharacter } from './components/AICharacter';
import { AvatarCustomizer } from './components/AvatarCustomizer';
import { DailyRewards } from './components/DailyRewards';
import { AchievementBoard } from './components/AchievementBoard';
import { FolkTales } from './components/FolkTales';
import { Dashboard } from './components/Dashboard';
import { generateQuiz, generateLesson } from './services/gemini';
import { UserProfile, DEFAULT_TEACHER, ACHIEVEMENTS_LIST, TeacherAvatar, UserRole } from './types';
import { Sparkles, GraduationCap, User, Settings, LayoutDashboard, Star, Trophy, XCircle, BookOpen, Mic, MousePointer2, ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from './utils';

type AppState = 'SETUP' | 'HOME' | 'LOADING' | 'LESSON' | 'QUIZ' | 'REPORT' | 'DASHBOARD' | 'MODE_SELECT' | 'FOLK_TALES';

export default function App() {
  const [state, setState] = useState<AppState>('SETUP');
  const [user, setUser] = useState<UserProfile>({
    name: '',
    stars: 0,
    level: 1,
    exp: 0,
    lastLoginDate: new Date().toISOString().split('T')[0],
    streak: 1,
    unlockedCharacters: ['titi-default'],
    achievements: ACHIEVEMENTS_LIST,
    currentTeacher: DEFAULT_TEACHER,
    quizHistory: [],
    role: 'STUDENT'
  });
  
  const [currentRole, setCurrentRole] = useState<UserRole>('STUDENT');
  
  const [claimedToday, setClaimedToday] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [lessonContent, setLessonContent] = useState<string>('');
  const [questions, setQuestions] = useState<any[]>([]);
  const [initialQuizMode, setInitialQuizMode] = useState<'touch' | 'voice'>('touch');
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<{ 
    score: number; 
    feedback: string;
    smartScore?: number;
    avgConfidence?: number;
    primaryEmotion?: string;
  } | null>(null);

  // Load user from local storage
  useEffect(() => {
    const saved = localStorage.getItem('naija_smart_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      setUser(parsed);
      setState('HOME');
      
      // Check streak
      const today = new Date().toISOString().split('T')[0];
      if (parsed.lastLoginDate !== today) {
        setClaimedToday(false);
      } else {
        setClaimedToday(true);
      }
    }
  }, []);

  // Save user to local storage
  useEffect(() => {
    if (user.name) {
      localStorage.setItem('naija_smart_user', JSON.stringify(user));
    }
  }, [user]);

  const handleSetupSave = (name: string, avatar: TeacherAvatar) => {
    setUser(prev => ({ ...prev, name, currentTeacher: avatar }));
    setState('HOME');
  };

  const selectSubject = (subject: string) => {
    setSelectedSubject(subject);
    setState('MODE_SELECT');
  };

  const startActivity = async (mode: 'LESSON' | 'QUIZ_VOICE' | 'QUIZ_TOUCH') => {
    if (!selectedSubject) return;
    
    setLoadingMessage(mode === 'LESSON' ? 'preparing your lesson' : 'preparing your quiz');
    setState('LOADING');
    setError(null);
    
    try {
      if (mode === 'LESSON') {
        const content = await generateLesson(selectedSubject, user.name, user.currentTeacher);
        setLessonContent(content);
        setQuestions([]); // No quiz questions needed yet
        setState('LESSON');
      } else {
        const quizQuestions = await generateQuiz(selectedSubject, user.name);
        if (quizQuestions.length === 0) {
          throw new Error("Could not generate quiz questions. Please try again.");
        }
        setQuestions(quizQuestions);
        setInitialQuizMode(mode === 'QUIZ_VOICE' ? 'voice' : 'touch');
        setState('QUIZ');
      }
    } catch (err: any) {
      console.error("Error starting activity:", err);
      const is429 = err?.message?.includes('429') || err?.status === 429;
      setError(is429 
        ? "Wow! So many kids are learning right now that our AI teacher needs a 1-minute break. Please try again in a moment!" 
        : "Oops! Something went wrong. Please try again.");
      setState('HOME');
    }
  };

  const startLesson = async (subject: string) => {
    // Legacy function, now we use selectSubject
    selectSubject(subject);
  };

  const handleStartQuizFromLesson = async () => {
    if (questions.length > 0) {
      setState('QUIZ');
    } else {
      setLoadingMessage('preparing your quiz');
      setState('LOADING');
      try {
        const quizQuestions = await generateQuiz(selectedSubject!, user.name);
        if (quizQuestions.length === 0) throw new Error("No questions");
        setQuestions(quizQuestions);
        setInitialQuizMode('touch');
        setState('QUIZ');
      } catch (err) {
        setError("Could not start quiz. Please try again.");
        setState('HOME');
      }
    }
  };

  const handleQuizComplete = (
    score: number, 
    feedback: string, 
    smartScore?: number, 
    avgConfidence?: number, 
    primaryEmotion?: string
  ) => {
    // Update user stats
    const expGained = score * 10;
    const starsGained = score * 5;
    
    const newQuizResult = {
      id: Math.random().toString(36).substr(2, 9),
      subject: selectedSubject!,
      score,
      total: questions.length,
      date: new Date().toISOString(),
      feedback,
      confidence: avgConfidence || 85,
      emotion: primaryEmotion || 'Happy',
      smartScore: smartScore || 0
    };

    setUser(prev => {
      const newExp = prev.exp + expGained;
      const newLevel = Math.floor(newExp / 100) + 1;
      
      // Check achievements
      const updatedAchievements = prev.achievements.map(a => {
        if (a.id === 'first-lesson' && !a.unlockedAt) return { ...a, unlockedAt: Date.now() };
        if (a.id === 'perfect-score' && score === 10 && !a.unlockedAt) return { ...a, unlockedAt: Date.now() };
        return a;
      });

      return {
        ...prev,
        stars: prev.stars + starsGained,
        exp: newExp,
        level: newLevel,
        achievements: updatedAchievements,
        quizHistory: [...prev.quizHistory, newQuizResult]
      };
    });

    setResults({ 
      score, 
      feedback, 
      smartScore, 
      avgConfidence, 
      primaryEmotion 
    });
    setState('REPORT');
  };

  const claimDailyReward = () => {
    if (claimedToday) return;
    const reward = user.streak * 10;
    setUser(prev => ({ ...prev, stars: prev.stars + reward }));
    setClaimedToday(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9FC]">
      {/* Navigation */}
      <nav className="bg-white border-b-4 border-slate-900 p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <button onClick={() => setState('HOME')} className="flex items-center gap-2">
            <div className="bg-primary p-2 rounded-xl border-2 border-slate-900">
              <GraduationCap className="text-white" />
            </div>
            <h1 className="text-2xl font-bold font-display tracking-tight hidden sm:block">NaijaSmart Kids</h1>
          </button>
          
          {user.name && (
            <div className="flex items-center gap-4 sm:gap-8">
              <button 
                onClick={() => setState('DASHBOARD')}
                className="flex items-center gap-2 hover:bg-slate-100 p-2 rounded-xl transition-colors"
              >
                <LayoutDashboard className="w-5 h-5" />
                <span className="font-bold text-sm hidden md:block">Dashboard</span>
              </button>
              <div className="flex items-center gap-2 bg-accent/20 px-3 py-1 rounded-full border-2 border-slate-900">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="font-bold text-sm">{user.stars}</span>
              </div>
              <div className="flex items-center gap-2 bg-primary/20 px-3 py-1 rounded-full border-2 border-slate-900">
                <Trophy className="w-4 h-4 text-primary" />
                <span className="font-bold text-sm">Lv. {user.level}</span>
              </div>
              <button 
                onClick={() => setState('SETUP')}
                className="flex items-center gap-2 hover:bg-slate-100 p-1 rounded-xl transition-colors"
              >
                <div className="w-8 h-8 rounded-full border-2 border-slate-900 overflow-hidden bg-secondary">
                  <AICharacter size="sm" config={user.currentTeacher} />
                </div>
                <span className="font-bold text-sm hidden md:block">{user.name}</span>
              </button>
            </div>
          )}
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {state === 'SETUP' && (
            <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <AvatarCustomizer onSave={handleSetupSave} />
            </motion.div>
          )}

          {state === 'HOME' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-7xl mx-auto p-4 sm:p-8"
            >
              <div className="grid lg:grid-cols-[1fr_350px] gap-8">
                <div className="space-y-8">
                  <div className="flex flex-col md:flex-row items-center gap-8 bg-white cartoon-card p-8">
                    <div className="flex-1 space-y-4">
                      {error && (
                        <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                          <XCircle className="w-5 h-5 flex-shrink-0" />
                          <p className="text-sm font-bold">{error}</p>
                        </div>
                      )}
                      <div className="inline-flex items-center gap-2 bg-accent/30 px-4 py-2 rounded-full border-2 border-slate-900 text-sm font-bold">
                        <Sparkles className="w-4 h-4" /> Welcome back, {user.name}!
                      </div>
                      <h2 className="text-4xl sm:text-5xl font-bold font-display leading-tight">
                        What would you like to <span className="text-primary">learn today?</span>
                      </h2>
                    </div>
                    <div className="relative">
                      <AICharacter size="lg" config={user.currentTeacher} />
                      <div className="absolute -bottom-4 -right-4 cartoon-card p-4 bg-white max-w-[200px] rotate-3">
                        <p className="font-bold text-sm">"Oya {user.name}, let's shine together!"</p>
                      </div>
                    </div>
                  </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {SUBJECT_CONFIG.map((subject) => (
                          <SubjectCard
                            key={subject.name}
                            subject={subject.name}
                            icon={subject.icon}
                            color={subject.color}
                            onClick={() => selectSubject(subject.name)}
                          />
                        ))}
                        
                        {/* Folk Tales Entry Point */}
                        <motion.button
                          whileHover={{ y: -8 }}
                          onClick={() => setState('FOLK_TALES')}
                          className="cartoon-card p-6 bg-white border-accent hover:border-accent transition-all group relative overflow-hidden"
                        >
                          <div className="absolute -right-4 -top-4 w-24 h-24 bg-accent/10 rounded-full group-hover:scale-150 transition-transform" />
                          <div className="relative z-10">
                            <div className="w-14 h-14 bg-accent/20 rounded-2xl border-4 border-slate-900 flex items-center justify-center mb-4 group-hover:rotate-12 transition-transform">
                              <BookOpen className="text-accent" size={28} />
                            </div>
                            <h3 className="text-xl font-bold mb-1">Folk Tales</h3>
                            <p className="text-xs text-slate-500">Traditional Nigerian stories & lessons</p>
                            <div className="mt-4 flex items-center gap-2 text-accent font-bold text-sm">
                              Explore Now <ArrowRight size={16} />
                            </div>
                          </div>
                        </motion.button>
                      </div>
                </div>

                <div className="space-y-6">
                  <DailyRewards 
                    streak={user.streak} 
                    claimed={claimedToday} 
                    onClaim={claimDailyReward} 
                  />
                  <AchievementBoard achievements={user.achievements} />
                </div>
              </div>
            </motion.div>
          )}

          {state === 'MODE_SELECT' && selectedSubject && (
            <motion.div 
              key="mode-select"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="max-w-4xl mx-auto p-8"
            >
              <div className="text-center mb-12">
                <button 
                  onClick={() => setState('HOME')}
                  className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-4 font-bold transition-colors"
                >
                  <ArrowLeft size={20} /> Back to Subjects
                </button>
                <h2 className="text-4xl font-bold font-display mb-4">Choose your activity for {selectedSubject}</h2>
                <p className="text-slate-500">What would you like to do first?</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <button 
                  onClick={() => startActivity('LESSON')}
                  className="cartoon-card p-8 bg-white hover:border-primary transition-all group"
                >
                  <div className="w-20 h-20 bg-primary/10 rounded-2xl border-4 border-slate-900 flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                    <BookOpen size={40} className="text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Watch Lesson</h3>
                  <p className="text-sm text-slate-500">Learn something new with {user.currentTeacher.name}!</p>
                </button>

                <button 
                  onClick={() => startActivity('QUIZ_TOUCH')}
                  className="cartoon-card p-8 bg-white hover:border-secondary transition-all group"
                >
                  <div className="w-20 h-20 bg-secondary/10 rounded-2xl border-4 border-slate-900 flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                    <MousePointer2 size={40} className="text-secondary" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Touch Quiz</h3>
                  <p className="text-sm text-slate-500">Test your knowledge with a fun touch quiz!</p>
                </button>

                <button 
                  onClick={() => startActivity('QUIZ_VOICE')}
                  className="cartoon-card p-8 bg-white hover:border-accent transition-all group"
                >
                  <div className="w-20 h-20 bg-accent/10 rounded-2xl border-4 border-slate-900 flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                    <Mic size={40} className="text-accent" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Voice Quiz</h3>
                  <p className="text-sm text-slate-500">Answer questions using only your voice!</p>
                </button>
              </div>
            </motion.div>
          )}

          {state === 'LOADING' && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center min-h-[60vh] gap-8"
            >
              <AICharacter mood="thinking" size="lg" config={user.currentTeacher} />
              <div className="text-center space-y-4">
                <h2 className="text-3xl font-bold font-display animate-pulse">
                  {user.currentTeacher.name} is {loadingMessage}...
                </h2>
                <p className="text-slate-500">Getting everything ready for you, {user.name}!</p>
              </div>
            </motion.div>
          )}

          {state === 'LESSON' && selectedSubject && (
            <motion.div key="lesson" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <LessonView 
                subject={selectedSubject}
                content={lessonContent}
                teacher={user.currentTeacher}
                onStartQuiz={handleStartQuizFromLesson}
              />
            </motion.div>
          )}

          {state === 'QUIZ' && selectedSubject && (
            <motion.div key="quiz" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <QuizSession 
                subject={selectedSubject}
                questions={questions}
                studentName={user.name}
                teacher={user.currentTeacher}
                openaiKey={user.openaiKey}
                onComplete={handleQuizComplete}
                initialMode={initialQuizMode}
              />
            </motion.div>
          )}

          {state === 'REPORT' && results && (
            <motion.div key="report" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <ReportCard 
                score={results.score}
                total={questions.length}
                feedback={results.feedback}
                teacher={user.currentTeacher}
                smartScore={results.smartScore}
                avgConfidence={results.avgConfidence}
                primaryEmotion={results.primaryEmotion}
                onRestart={() => startLesson(selectedSubject!)}
                onHome={() => setState('HOME')}
              />
            </motion.div>
          )}

          {state === 'FOLK_TALES' && (
            <motion.div 
              key="folk-tales" 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              exit={{ opacity: 0, y: -20 }}
              className="max-w-7xl mx-auto p-4 sm:p-8"
            >
              <button 
                onClick={() => setState('HOME')}
                className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-8 font-bold transition-colors"
              >
                <ArrowLeft size={20} /> Back to Home
              </button>
              <FolkTales teacher={user.currentTeacher} />
            </motion.div>
          )}

          {state === 'DASHBOARD' && (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Dashboard 
                user={user} 
                role={currentRole} 
                onSwitchRole={setCurrentRole} 
                onUpdateUser={(updates) => setUser(prev => ({ ...prev, ...updates }))}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white p-8 mt-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4 font-display">NaijaSmart Kids</h3>
            <p className="text-slate-400">Empowering the next generation of Nigerian leaders through AI-powered education.</p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-slate-400">
              <li><button className="hover:text-white transition-colors">Parent Dashboard</button></li>
              <li><button className="hover:text-white transition-colors">Teacher Portal</button></li>
              <li><button className="hover:text-white transition-colors">Learning Resources</button></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Cultural Values</h4>
            <p className="text-slate-400 italic">"Unity and Faith, Peace and Progress"</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
