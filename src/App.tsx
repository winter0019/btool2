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
import { Sparkles, GraduationCap, User, Settings, LayoutDashboard, Star, Trophy, XCircle, BookOpen, Mic, MousePointer2, ArrowLeft, ArrowRight, LogOut } from 'lucide-react';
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

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out? This will reset your progress on this device.")) {
      localStorage.removeItem('naija_smart_user');
      window.location.reload();
    }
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
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 p-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <button onClick={() => setState('HOME')} className="flex items-center gap-3 group">
            <div className="bg-primary p-2 rounded-2xl shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
              <GraduationCap className="text-white" />
            </div>
            <h1 className="text-2xl font-extrabold font-display tracking-tight hidden sm:block text-slate-900">
              Naija<span className="text-primary">Smart</span>
            </h1>
          </button>
          
          {user.name && (
            <div className="flex items-center gap-3 sm:gap-6">
              <button 
                onClick={() => setState('DASHBOARD')}
                className="flex items-center gap-2 hover:bg-slate-100 px-3 py-2 rounded-2xl transition-all"
              >
                <LayoutDashboard className="w-5 h-5 text-slate-600" />
                <span className="font-bold text-sm hidden md:block text-slate-700">
                  {currentRole === 'STUDENT' ? 'My Progress' : 'Dashboard'}
                </span>
              </button>
              
              <div className="hidden sm:flex items-center gap-3">
                <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-2xl border border-amber-100">
                  <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                  <span className="font-bold text-sm text-amber-700">{user.stars}</span>
                </div>
                <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-2xl border border-primary/10">
                  <Trophy className="w-4 h-4 text-primary" />
                  <span className="font-bold text-sm text-primary">Lv. {user.level}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setState('SETUP')}
                  className="flex items-center gap-2 hover:bg-slate-100 p-1.5 rounded-2xl transition-all border border-slate-200"
                >
                  <div className="w-9 h-9 rounded-xl overflow-hidden bg-slate-100 shadow-inner">
                    <AICharacter size="sm" config={user.currentTeacher} />
                  </div>
                  <span className="font-bold text-sm hidden md:block text-slate-700 pr-2">{user.name}</span>
                </button>

                <button 
                  onClick={handleLogout}
                  className="p-2.5 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all border border-transparent hover:border-rose-100"
                  title="Log Out"
                >
                  <LogOut size={20} />
                </button>
              </div>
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
                  <div className="flex flex-col md:flex-row items-center gap-10 bg-white cartoon-card p-10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32" />
                    <div className="flex-1 space-y-6 relative z-10">
                      {error && (
                        <div className="bg-red-50 border border-red-100 text-red-700 px-5 py-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                          <XCircle className="w-5 h-5 flex-shrink-0" />
                          <p className="text-sm font-bold">{error}</p>
                        </div>
                      )}
                      <div className="inline-flex items-center gap-2 bg-primary/10 px-5 py-2.5 rounded-full text-primary text-sm font-bold">
                        <Sparkles className="w-4 h-4" /> Welcome back, {user.name}!
                      </div>
                      <h2 className="text-5xl sm:text-6xl font-black font-display leading-tight tracking-tight text-slate-900">
                        What would you like to <span className="text-primary">learn today?</span>
                      </h2>
                      <p className="text-slate-500 text-lg max-w-lg">
                        Choose a subject below to start your adventure with {user.currentTeacher.name}!
                      </p>
                    </div>
                    <div className="relative group">
                      <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full scale-75 group-hover:scale-100 transition-transform" />
                      <AICharacter size="lg" config={user.currentTeacher} />
                      <motion.div 
                        initial={{ rotate: 12, scale: 0.9 }}
                        animate={{ rotate: 3, scale: 1 }}
                        className="absolute -bottom-6 -right-6 glass-card p-5 max-w-[220px] border-2 border-white shadow-2xl"
                      >
                        <p className="font-bold text-sm text-slate-800 leading-relaxed">"Oya {user.name}, let's shine together!"</p>
                      </motion.div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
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
                      className="cartoon-card p-8 bg-amber-50 border-amber-100 hover:bg-amber-100 transition-all group relative overflow-hidden flex flex-col items-center justify-center text-center gap-6"
                    >
                      <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-200/20 rounded-full group-hover:scale-150 transition-transform" />
                      
                      <div className="p-5 bg-white rounded-3xl border-2 border-amber-100 shadow-sm group-hover:rotate-6 transition-transform">
                        <BookOpen className="text-amber-600" size={40} />
                      </div>
                      
                      <div className="space-y-1">
                        <h3 className="text-2xl font-bold font-display text-amber-900">Folk Tales</h3>
                        <p className="text-xs font-medium text-amber-700 uppercase tracking-widest">Cultural Stories</p>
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
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              className="max-w-6xl mx-auto p-4 sm:p-8"
            >
              <div className="text-center mb-16">
                <button 
                  onClick={() => setState('HOME')}
                  className="inline-flex items-center gap-2 text-slate-500 hover:text-primary mb-6 font-black uppercase tracking-widest text-[10px] transition-all bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm"
                >
                  <ArrowLeft size={16} /> Back to Subjects
                </button>
                <h2 className="text-5xl font-black font-display mb-4 text-slate-900 tracking-tight">Choose your activity</h2>
                <p className="text-slate-500 font-medium text-lg">What would you like to do with <span className="text-primary font-bold">{selectedSubject}</span> today?</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <button 
                  onClick={() => startActivity('LESSON')}
                  className="cartoon-card p-12 bg-white hover:border-primary transition-all group flex flex-col items-center text-center gap-8 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform" />
                  <div className="w-28 h-28 bg-primary/10 rounded-[2.5rem] flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner relative z-10">
                    <BookOpen size={56} className="text-primary" />
                  </div>
                  <div className="space-y-3 relative z-10">
                    <h3 className="text-3xl font-black font-display text-slate-900">Watch Lesson</h3>
                    <p className="text-slate-500 font-medium leading-relaxed">Learn something new with {user.currentTeacher.name}!</p>
                  </div>
                </button>

                <button 
                  onClick={() => startActivity('QUIZ_TOUCH')}
                  className="cartoon-card p-12 bg-white hover:border-secondary transition-all group flex flex-col items-center text-center gap-8 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform" />
                  <div className="w-28 h-28 bg-secondary/10 rounded-[2.5rem] flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner relative z-10">
                    <MousePointer2 size={56} className="text-secondary" />
                  </div>
                  <div className="space-y-3 relative z-10">
                    <h3 className="text-3xl font-black font-display text-slate-900">Touch Quiz</h3>
                    <p className="text-slate-500 font-medium leading-relaxed">Test your knowledge with a fun touch quiz!</p>
                  </div>
                </button>

                <button 
                  onClick={() => startActivity('QUIZ_VOICE')}
                  className="cartoon-card p-12 bg-white hover:border-accent transition-all group flex flex-col items-center text-center gap-8 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform" />
                  <div className="w-28 h-28 bg-accent/10 rounded-[2.5rem] flex items-center justify-center group-hover:scale-110 transition-transform shadow-inner relative z-10">
                    <Mic size={56} className="text-accent" />
                  </div>
                  <div className="space-y-3 relative z-10">
                    <h3 className="text-3xl font-black font-display text-slate-900">Voice Quiz</h3>
                    <p className="text-slate-500 font-medium leading-relaxed">Answer questions using only your voice!</p>
                  </div>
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
              className="flex flex-col items-center justify-center min-h-[70vh] gap-10"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full animate-pulse" />
                <AICharacter mood="thinking" size="lg" config={user.currentTeacher} />
              </div>
              <div className="text-center space-y-4">
                <h2 className="text-4xl font-black font-display text-slate-900 tracking-tight">
                  {user.currentTeacher.name} is <span className="text-primary">{loadingMessage}...</span>
                </h2>
                <p className="text-slate-500 font-medium text-lg">Getting everything ready for you, {user.name}!</p>
                <div className="flex gap-2 justify-center mt-6">
                  {[0, 1, 2].map(i => (
                    <motion.div
                      key={i}
                      animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                      transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                      className="w-3 h-3 bg-primary rounded-full"
                    />
                  ))}
                </div>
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
