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

  const handleSaveKey = () => {
    onUpdateUser({ openaiKey: tempKey });
    alert("Settings saved!");
  };

  const renderSettingsView = () => (
    <div className="space-y-8">
      <div className="cartoon-card p-8 bg-white">
        <h3 className="text-2xl font-bold font-display mb-6 flex items-center gap-2">
          <Settings className="text-primary" /> App Settings
        </h3>
        
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="block font-bold text-slate-700">OpenAI API Key (Optional)</label>
            <p className="text-xs text-slate-500 mb-2">Adding an OpenAI key enables "Smart Voice Matching" for better voice recognition.</p>
            <div className="flex gap-4">
              <input 
                type="password" 
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
                placeholder="sk-..."
                className="flex-1 px-4 py-2 border-4 border-slate-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <button 
                onClick={handleSaveKey}
                className="cartoon-button bg-primary text-white"
              >
                Save Key
              </button>
            </div>
          </div>

          <div className="p-4 bg-accent/10 rounded-xl border-2 border-accent/20">
            <p className="text-sm font-medium text-slate-700">
              Your key is stored locally in your browser and is only used for AI features.
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStudentView = () => (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="cartoon-card p-6 bg-white flex items-center gap-4">
          <div className="p-4 bg-primary/10 rounded-2xl border-2 border-slate-900">
            <Award className="text-primary" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Total Stars</p>
            <p className="text-2xl font-bold">{user.stars}</p>
          </div>
        </div>
        <div className="cartoon-card p-6 bg-white flex items-center gap-4">
          <div className="p-4 bg-accent/10 rounded-2xl border-2 border-slate-900">
            <History className="text-accent" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Quizzes Done</p>
            <p className="text-2xl font-bold">{user.quizHistory.length}</p>
          </div>
        </div>
        <div className="cartoon-card p-6 bg-white flex items-center gap-4">
          <div className="p-4 bg-secondary/10 rounded-2xl border-2 border-slate-900">
            <TrendingUp className="text-secondary" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Current Level</p>
            <p className="text-2xl font-bold">{user.level}</p>
          </div>
        </div>
      </div>

      <div className="cartoon-card p-8 bg-white">
        <h3 className="text-2xl font-bold font-display mb-6 flex items-center gap-2">
          <History className="text-primary" /> Quiz History
        </h3>
        {user.quizHistory.length === 0 ? (
          <div className="text-center py-12 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
            <p className="text-slate-500">No quizzes completed yet. Oya, start learning!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {user.quizHistory.slice().reverse().map((quiz) => (
              <div key={quiz.id} className="flex items-center justify-between p-4 border-2 border-slate-100 rounded-xl hover:border-primary/30 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center font-bold">
                    {quiz.subject[0]}
                  </div>
                  <div>
                    <p className="font-bold">{quiz.subject}</p>
                    <p className="text-xs text-slate-500">{new Date(quiz.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary">{quiz.score} / {quiz.total}</p>
                  <p className="text-xs text-slate-400">Smart Score: {quiz.smartScore || 0}</p>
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
        <div className="bg-primary/10 cartoon-card p-8 border-primary">
          <h3 className="text-2xl font-bold font-display mb-2">Parental Overview</h3>
          <p className="text-slate-600">Tracking {user.name}'s educational journey and emotional growth.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="cartoon-card p-8 bg-white">
            <h4 className="text-xl font-bold font-display mb-6 flex items-center gap-2">
              <Brain className="text-primary" /> Learning Performance
            </h4>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <span className="font-medium">Average Accuracy</span>
                <span className="font-bold text-2xl text-primary">{avgScore}%</span>
              </div>
              <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden border-2 border-slate-900">
                <div className="bg-primary h-full" style={{ width: `${avgScore}%` }} />
              </div>
              <div className="grid grid-cols-3 gap-4 pt-4">
                <div className="p-4 bg-slate-50 rounded-xl border-2 border-slate-100">
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Confidence</p>
                  <p className="text-lg font-bold">{getConfidenceLabel(avgConfidence)}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border-2 border-slate-100">
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Smart Score</p>
                  <p className="text-lg font-bold">{avgSmartScore}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-xl border-2 border-slate-100">
                  <p className="text-[10px] text-slate-500 uppercase font-bold">Emotion</p>
                  <p className="text-lg font-bold capitalize">{primaryEmotion}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="cartoon-card p-8 bg-white">
            <h4 className="text-xl font-bold font-display mb-6 flex items-center gap-2">
              <Heart className="text-red-500" /> Emotional Trend
            </h4>
            <div className="space-y-4">
              <p className="text-slate-600 italic">"{user.name} shows great excitement during Science and Culture lessons. Confidence is growing in Arithmetic."</p>
              <div className="flex items-center gap-4 p-4 bg-red-50 rounded-xl border-2 border-red-100">
                <ShieldCheck className="text-red-500" />
                <div>
                  <p className="font-bold text-sm">Parent Tip</p>
                  <p className="text-xs text-slate-600">Encourage {user.name} to explain what they learned about Nigerian festivals today.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAdminView = () => (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h3 className="text-3xl font-bold font-display">System Administration</h3>
        <button className="cartoon-button bg-primary text-white">Add New Lesson</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Students', value: '1,240', icon: User, color: 'bg-blue-500' },
          { label: 'Lessons Active', value: '45', icon: BookOpen, color: 'bg-green-500' },
          { label: 'Avg. Engagement', value: '88%', icon: TrendingUp, color: 'bg-purple-500' },
          { label: 'System Health', value: 'Optimal', icon: ShieldCheck, color: 'bg-emerald-500' },
        ].map((stat) => (
          <div key={stat.label} className="cartoon-card p-6 bg-white">
            <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center mb-4 text-white", stat.color)}>
              <stat.icon size={20} />
            </div>
            <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
            <p className="text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="cartoon-card p-8 bg-white">
        <h4 className="text-xl font-bold font-display mb-6">Recent Platform Activity</h4>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-full border-2 border-slate-200" />
                <div>
                  <p className="font-bold">New lesson published: "The River Niger"</p>
                  <p className="text-xs text-slate-500">2 hours ago by Admin</p>
                </div>
              </div>
              <button className="text-primary font-bold text-sm">View</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-4xl font-bold font-display">Dashboard</h2>
            <p className="text-slate-500">Welcome to your personalized control center.</p>
          </div>
          <div className="flex bg-white p-1 rounded-2xl border-4 border-slate-900 overflow-hidden ml-4">
            <button 
              onClick={() => setActiveTab('DASHBOARD')}
              className={cn(
                "px-4 py-2 rounded-xl font-bold text-sm transition-all",
                activeTab === 'DASHBOARD' ? "bg-slate-900 text-white" : "hover:bg-slate-100"
              )}
            >
              <LayoutDashboard size={18} className="inline mr-2" /> Overview
            </button>
            <button 
              onClick={() => setActiveTab('SETTINGS')}
              className={cn(
                "px-4 py-2 rounded-xl font-bold text-sm transition-all",
                activeTab === 'SETTINGS' ? "bg-slate-900 text-white" : "hover:bg-slate-100"
              )}
            >
              <Settings size={18} className="inline mr-2" /> Settings
            </button>
          </div>
        </div>
        
        <div className="flex bg-white p-1 rounded-2xl border-4 border-slate-900 overflow-hidden">
          {(['STUDENT', 'PARENT', 'ADMIN'] as UserRole[]).map((r) => (
            <button
              key={r}
              onClick={() => onSwitchRole(r)}
              className={cn(
                "px-4 py-2 rounded-xl font-bold text-sm transition-all",
                role === r ? "bg-primary text-white" : "hover:bg-slate-100"
              )}
            >
              {r.charAt(0) + r.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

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
