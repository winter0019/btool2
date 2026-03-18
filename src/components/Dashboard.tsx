import React from 'react';
import { motion } from 'motion/react';
import { UserProfile, QuizResult, UserRole } from '../types';
import { 
  BarChart, 
  TrendingUp, 
  Clock, 
  Brain, 
  Heart, 
  Award, 
  History, 
  BookOpen,
  ChevronRight,
  ShieldCheck,
  User,
  Settings,
  LayoutDashboard
} from 'lucide-react';
import { cn } from '../utils';

interface DashboardProps {
  user: UserProfile;
  role: UserRole;
  onSwitchRole: (role: UserRole) => void;
}

export const Dashboard: React.FC<DashboardProps & { onUpdateUser: (updates: Partial<UserProfile>) => void }> = ({ user, role, onSwitchRole, onUpdateUser }) => {
  const [activeTab, setActiveTab] = React.useState<'DASHBOARD' | 'SETTINGS'>('DASHBOARD');
  const [tempKey, setTempKey] = React.useState(user.openaiKey || '');
  const [showParentalGate, setShowParentalGate] = React.useState(false);
  const [gateAnswer, setGateAnswer] = React.useState('');
  const [gateQuestion, setGateQuestion] = React.useState({ q: '', a: 0 });

  const handleSaveKey = () => {
    onUpdateUser({ openaiKey: tempKey });
    alert("Settings saved!");
  };

  const startParentalGate = (targetRole: UserRole) => {
    if (targetRole === 'STUDENT') {
      onSwitchRole('STUDENT');
      return;
    }
    
    // Simple math question for parental gate
    const n1 = Math.floor(Math.random() * 10) + 10;
    const n2 = Math.floor(Math.random() * 10) + 5;
    setGateQuestion({ q: `${n1} + ${n2}`, a: n1 + n2 });
    setShowParentalGate(true);
  };

  const verifyGate = () => {
    if (parseInt(gateAnswer) === gateQuestion.a) {
      onSwitchRole('PARENT'); // Default to parent if gate passed
      setShowParentalGate(false);
      setGateAnswer('');
    } else {
      alert("Oops! That's not correct. Ask a parent for help!");
      setShowParentalGate(false);
      setGateAnswer('');
    }
  };

  const renderSettingsView = () => (
    <div className="space-y-8">
      <div className="cartoon-card p-10 bg-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32" />
        <h3 className="text-3xl font-bold font-display mb-8 flex items-center gap-3 relative z-10">
          <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
            <Settings className="text-primary" />
          </div>
          App Settings
        </h3>
        
        <div className="space-y-8 relative z-10">
          <div className="space-y-4">
            <label className="block text-lg font-bold text-slate-800">OpenAI API Key (Optional)</label>
            <p className="text-sm text-slate-500 max-w-md">Adding an OpenAI key enables "Smart Voice Matching" for better voice recognition during quizzes.</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <input 
                type="password" 
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                placeholder="sk-..."
                className="flex-1 px-5 py-3 border-2 border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/30 transition-all text-lg"
              />
              <button 
                onClick={handleSaveKey}
                className="cartoon-button bg-primary text-white py-3 px-10"
              >
                Save Key
              </button>
            </div>
          </div>

          <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-4">
            <ShieldCheck className="text-amber-600 flex-shrink-0 mt-1" size={20} />
            <p className="text-sm font-medium text-amber-800 leading-relaxed">
              Your key is stored locally in your browser and is only used for AI features. We never see or store your key on our servers.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStudentView = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="cartoon-card p-8 bg-white flex items-center gap-6 group">
          <div className="p-5 bg-amber-50 rounded-3xl border border-amber-100 group-hover:scale-110 transition-transform">
            <Award className="text-amber-500 w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Total Stars</p>
            <p className="text-4xl font-black font-display text-slate-900">{user.stars}</p>
          </div>
        </div>
        <div className="cartoon-card p-8 bg-white flex items-center gap-6 group">
          <div className="p-5 bg-blue-50 rounded-3xl border border-blue-100 group-hover:scale-110 transition-transform">
            <History className="text-blue-500 w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Quizzes Done</p>
            <p className="text-4xl font-black font-display text-slate-900">{user.quizHistory.length}</p>
          </div>
        </div>
        <div className="cartoon-card p-8 bg-white flex items-center gap-6 group">
          <div className="p-5 bg-emerald-50 rounded-3xl border border-emerald-100 group-hover:scale-110 transition-transform">
            <TrendingUp className="text-emerald-500 w-8 h-8" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Current Level</p>
            <p className="text-4xl font-black font-display text-slate-900">{user.level}</p>
          </div>
        </div>
      </div>

      <div className="cartoon-card p-10 bg-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32" />
        <h3 className="text-3xl font-bold font-display mb-8 flex items-center gap-3 relative z-10">
          <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
            <History className="text-primary" />
          </div>
          Quiz History
        </h3>
        {user.quizHistory.length === 0 ? (
          <div className="text-center py-20 bg-slate-50/50 rounded-[2.5rem] border-4 border-dashed border-slate-100 relative z-10">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
              <BookOpen className="text-slate-300" size={32} />
            </div>
            <p className="text-slate-500 text-lg font-medium">No quizzes completed yet. Oya, start learning!</p>
          </div>
        ) : (
          <div className="space-y-4 relative z-10">
            {user.quizHistory.slice().reverse().map((quiz) => (
              <div key={quiz.id} className="flex items-center justify-between p-6 bg-white border-2 border-slate-50 rounded-3xl hover:border-primary/20 hover:shadow-md transition-all group">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center font-black text-xl text-slate-500 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                    {quiz.subject[0]}
                  </div>
                  <div>
                    <p className="font-bold text-lg text-slate-800">{quiz.subject}</p>
                    <p className="text-sm font-medium text-slate-500">{new Date(quiz.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-primary">{quiz.score}<span className="text-sm text-slate-400 mx-1">/</span>{quiz.total}</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Smart Score: {quiz.smartScore || 0}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderParentView = () => {
    const avgScore = user.quizHistory.length > 0 
      ? Math.round((user.quizHistory.reduce((acc, q) => acc + (q.score / q.total), 0) / user.quizHistory.length) * 100)
      : 0;

    const avgConfidence = user.quizHistory.length > 0
      ? Math.round(user.quizHistory.reduce((acc, q) => acc + (q.confidence || 0), 0) / user.quizHistory.length)
      : 0;

    const avgSmartScore = user.quizHistory.length > 0
      ? Math.round(user.quizHistory.reduce((acc, q) => acc + (q.smartScore || 0), 0) / user.quizHistory.length)
      : 0;

    const emotions = user.quizHistory.map(q => q.emotion).filter(Boolean);
    const primaryEmotion = emotions.length > 0
      ? emotions.sort((a,b) => emotions.filter(v => v===a).length - emotions.filter(v => v===b).length).pop()
      : "Happy";

    const getConfidenceLabel = (conf: number) => {
      if (conf > 80) return "High";
      if (conf > 50) return "Moderate";
      return "Low";
    };

    return (
      <div className="space-y-8">
        <div className="bg-primary/5 cartoon-card p-10 border-primary/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -mr-32 -mt-32" />
          <div className="relative z-10">
            <h3 className="text-3xl font-black font-display mb-3 text-slate-900">Parental Overview</h3>
            <p className="text-slate-600 text-lg font-medium">Tracking {user.name}'s educational journey and emotional growth.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="cartoon-card p-10 bg-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-32 h-32 bg-primary/5 rounded-full -ml-16 -mt-16" />
            <h4 className="text-2xl font-bold font-display mb-8 flex items-center gap-3 relative z-10">
              <div className="p-2 bg-primary/5 rounded-xl border border-primary/10">
                <Brain className="text-primary" />
              </div>
              Learning Performance
            </h4>
            <div className="space-y-8 relative z-10">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <span className="font-bold text-slate-500 uppercase tracking-widest text-xs">Average Accuracy</span>
                  <span className="font-black text-4xl text-primary">{avgScore}%</span>
                </div>
                <div className="w-full bg-slate-100 h-5 rounded-full overflow-hidden border border-slate-200 shadow-inner">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${avgScore}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="bg-primary h-full rounded-full shadow-lg shadow-primary/20" 
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Confidence</p>
                  <p className="text-xl font-bold text-slate-800">{getConfidenceLabel(avgConfidence)}</p>
                </div>
                <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Smart Score</p>
                  <p className="text-xl font-bold text-slate-800">{avgSmartScore}</p>
                </div>
                <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100 text-center">
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-2">Emotion</p>
                  <p className="text-xl font-bold text-slate-800 capitalize">{primaryEmotion}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="cartoon-card p-10 bg-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-32 h-32 bg-rose-50 rounded-full -ml-16 -mt-16" />
            <h4 className="text-2xl font-bold font-display mb-8 flex items-center gap-3 relative z-10">
              <div className="p-2 bg-rose-50 rounded-xl border border-rose-100">
                <Heart className="text-rose-500" />
              </div>
              Emotional Trend
            </h4>
            <div className="space-y-8 relative z-10">
              <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 relative">
                <div className="absolute -top-3 -left-3 text-4xl opacity-20">"</div>
                <p className="text-slate-700 text-lg font-medium leading-relaxed italic">
                  {user.name} shows great excitement during Science and Culture lessons. Confidence is growing in Arithmetic.
                </p>
                <div className="absolute -bottom-3 -right-3 text-4xl opacity-20">"</div>
              </div>
              
              <div className="flex items-start gap-5 p-6 bg-rose-50 rounded-3xl border border-rose-100">
                <div className="p-3 bg-white rounded-2xl shadow-sm">
                  <ShieldCheck className="text-rose-500" size={24} />
                </div>
                <div>
                  <p className="font-black text-rose-900 uppercase tracking-widest text-xs mb-1">Parent Tip</p>
                  <p className="text-rose-800 font-medium leading-relaxed">
                    Encourage {user.name} to explain what they learned about Nigerian festivals today. This helps reinforce memory and speaking skills!
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAdminView = () => (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h3 className="text-4xl font-black font-display text-slate-900">System Administration</h3>
          <p className="text-slate-500 font-medium">Manage platform content and monitor student engagement.</p>
        </div>
        <button className="cartoon-button bg-primary text-white py-3 px-8 shadow-lg shadow-primary/20">Add New Lesson</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Students', value: '1,240', icon: User, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
          { label: 'Lessons Active', value: '45', icon: BookOpen, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
          { label: 'Avg. Engagement', value: '88%', icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100' },
          { label: 'System Health', value: 'Optimal', icon: ShieldCheck, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' },
        ].map((stat) => (
            <div key={stat.label} className="cartoon-card p-8 bg-white group">
              <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-sm border group-hover:scale-110 transition-transform", stat.bg, stat.border, stat.color)}>
                <stat.icon size={28} />
              </div>
              <p className="text-xs font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</p>
              <p className="text-3xl font-black text-slate-900">{stat.value}</p>
            </div>
        ))}
      </div>

      <div className="cartoon-card p-10 bg-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32" />
        <h4 className="text-2xl font-bold font-display mb-8 relative z-10">Recent Platform Activity</h4>
        <div className="space-y-4 relative z-10">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between p-6 bg-slate-50/50 border border-slate-100 rounded-3xl hover:bg-white hover:shadow-md transition-all group">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 bg-white rounded-2xl border border-slate-200 flex items-center justify-center shadow-sm group-hover:border-primary/20 transition-colors">
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">New lesson published: "The River Niger"</p>
                  <p className="text-sm font-medium text-slate-500">2 hours ago by Admin</p>
                </div>
              </div>
              <button className="text-primary font-black text-sm uppercase tracking-widest hover:underline">View</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8 mb-12">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center shadow-inner border border-primary/10">
            <LayoutDashboard size={40} className="text-primary" />
          </div>
          <div>
            <h2 className="text-5xl font-black font-display tracking-tight text-slate-900">
              {role === 'STUDENT' ? 'My Progress' : 'Dashboard'}
            </h2>
            <p className="text-slate-500 text-lg font-medium">
              {role === 'STUDENT' ? 'See how much you have learned!' : 'Welcome back to your control center.'}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
          <div className="flex bg-slate-100 p-1.5 rounded-[1.5rem] border border-slate-200 w-full sm:w-auto">
            <button 
              onClick={() => setActiveTab('DASHBOARD')}
              className={cn(
                "flex-1 sm:flex-none px-6 py-2.5 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2",
                activeTab === 'DASHBOARD' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <LayoutDashboard size={18} /> Overview
            </button>
            <button 
              onClick={() => setActiveTab('SETTINGS')}
              className={cn(
                "flex-1 sm:flex-none px-6 py-2.5 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2",
                activeTab === 'SETTINGS' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Settings size={18} /> Settings
            </button>
          </div>
          
          <div className="flex bg-slate-100 p-1.5 rounded-[1.5rem] border border-slate-200 w-full sm:w-auto">
            {role === 'STUDENT' ? (
              <button
                onClick={() => startParentalGate('PARENT')}
                className="w-full sm:w-auto px-6 py-2.5 rounded-2xl font-bold text-sm bg-white text-primary shadow-sm flex items-center justify-center gap-2 border border-primary/10"
              >
                <ShieldCheck size={18} /> Parent Mode
              </button>
            ) : (
              (['STUDENT', 'PARENT', 'ADMIN'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => onSwitchRole(r)}
                  className={cn(
                    "flex-1 sm:flex-none px-6 py-2.5 rounded-2xl font-bold text-sm transition-all",
                    role === r ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-slate-500 hover:text-slate-700"
                  )}
                >
                  {r.charAt(0) + r.slice(1).toLowerCase()}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Parental Gate Modal */}
      {showParentalGate && (
        <div className="fixed inset-0 z-[200] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-8 rounded-[2rem] border-8 border-slate-900 max-w-sm w-full text-center"
          >
            <h3 className="text-2xl font-bold mb-4">Parental Gate</h3>
            <p className="text-slate-500 mb-6">Please solve this math problem to enter Parent Mode:</p>
            <div className="text-3xl font-bold mb-6 bg-slate-100 p-4 rounded-2xl border-4 border-slate-900">
              {gateQuestion.q} = ?
            </div>
            <input 
              type="number"
              value={gateAnswer}
              onChange={(e) => setGateAnswer(e.target.value)}
              className="w-full px-4 py-3 border-4 border-slate-900 rounded-xl mb-6 text-center text-xl font-bold"
              autoFocus
            />
            <div className="flex gap-4">
              <button 
                onClick={() => setShowParentalGate(false)}
                className="flex-1 py-3 bg-slate-100 rounded-xl font-bold border-2 border-slate-900"
              >
                Cancel
              </button>
              <button 
                onClick={verifyGate}
                className="flex-1 py-3 bg-primary text-white rounded-xl font-bold border-2 border-slate-900"
              >
                Enter
              </button>
            </div>
          </motion.div>
        </div>
      )}

      <motion.div
        key={`${role}-${activeTab}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        {activeTab === 'SETTINGS' ? renderSettingsView() : (
          <>
            {role === 'STUDENT' && renderStudentView()}
            {role === 'PARENT' && renderParentView()}
            {role === 'ADMIN' && renderAdminView()}
          </>
        )}
      </motion.div>
    </div>
  );
};
