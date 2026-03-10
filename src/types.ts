export interface TeacherAvatar {
  id: string;
  name: string;
  geleColor: string;
  skinColor: string;
  personality: string; // 'cheerful', 'strict-but-kind', 'energetic', 'calm'
  accessory: 'glasses' | 'necklace' | 'none';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: number;
}

export type UserRole = 'STUDENT' | 'PARENT' | 'ADMIN';

export interface QuizResult {
  id: string;
  subject: string;
  score: number;
  total: number;
  date: string;
  feedback: string;
  confidence?: number; // 0-100
  emotion?: string;
  smartScore?: number;
}

export interface UserProfile {
  name: string;
  stars: number;
  level: number;
  exp: number;
  lastLoginDate: string;
  streak: number;
  unlockedCharacters: string[];
  achievements: Achievement[];
  currentTeacher: TeacherAvatar;
  quizHistory: QuizResult[];
  role: UserRole;
  openaiKey?: string;
}

export const DEFAULT_TEACHER: TeacherAvatar = {
  id: 'titi-default',
  name: 'Auntie Titi',
  geleColor: '#FF6B6B',
  skinColor: '#4ECDC4',
  personality: 'cheerful',
  accessory: 'none',
};

export const ACHIEVEMENTS_LIST: Achievement[] = [
  { id: 'first-lesson', title: 'Early Bird', description: 'Complete your first lesson', icon: '🌅' },
  { id: 'perfect-score', title: 'Brainiac', description: 'Get 10/10 in a quiz', icon: '🧠' },
  { id: 'streak-3', title: 'Consistent Learner', description: '3-day learning streak', icon: '🔥' },
  { id: 'culture-expert', title: 'Naija Pride', description: 'Complete 5 Culture lessons', icon: '🇳🇬' },
];
