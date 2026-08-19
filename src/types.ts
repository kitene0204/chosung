export type ThemeColorId = 'indigo' | 'coral' | 'emerald' | 'amber' | 'purple' | 'rose' | 'ocean';

export type TitleFontSize = 'normal' | 'large' | 'huge';

export interface ThemeConfig {
  id: ThemeColorId;
  name: string;
  primary: string; // Tailwind color class or hex
  primaryBg: string;
  accent: string;
  gradient: string;
  badgeBg: string;
  border: string;
}

export interface QuizCustomTheme {
  title: string;
  subtitle: string;
  teacherName: string;
  schoolGrade: string;
  themeColorId: ThemeColorId;
  titleFontSize: TitleFontSize;
}

export interface QuizQuestion {
  id: string;
  word: string;
  chosung: string;
  hintType: 'text' | 'image';
  hintText: string;
  hintImageUrl?: string;
  emoji?: string;
  category: string;
  timeLimit: number; // in seconds (10 to 60)
  points: number; // default 1000
  difficulty: 'easy' | 'normal' | 'hard';
}

export interface QuestionSubmission {
  playerId: string;
  questionId: string;
  answer: string;
  isCorrect: boolean;
  timeSpentMs: number;
  timeRemainingMs: number;
  pointsEarned: number;
  streakBonus: number;
  submittedAt: number;
}

export interface Player {
  id: string;
  nickname: string;
  avatar: string;
  isHost: boolean;
  isBot?: boolean;
  botSpeedFactor?: number; // for realistic simulated delays
  score: number;
  previousScore: number;
  streak: number;
  maxStreak: number;
  correctCount: number;
  totalSubmissions: number;
  lastAnswerCorrect?: boolean | null;
  lastPointsEarned?: number;
  currentRank: number;
  previousRank: number;
  hasSubmittedCurrentQuestion: boolean;
  submissions: Record<string, QuestionSubmission>;
}

export type GameStatus = 
  | 'settings'        // Teacher is configuring title & questions
  | 'lobby'           // Host & students in lobby
  | 'countdown'       // 3-2-1 starting round
  | 'question_active' // Question in progress
  | 'round_result'    // Question ended, reveal answer & leaderboard
  | 'podium';         // Final podium & award ceremony

export interface RoomSettings {
  timePerQuestion: number;
  hintDelayRatio: number; // e.g. 0.4 means hint appears after 40% time elapsed
  allowRetries: boolean;
  streakBonusEnabled: boolean;
  soundEnabled: boolean;
  botClassmatesCount: number;
}

export interface PresetQuiz {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  themeColor: ThemeColorId;
  emoji: string;
  questions: QuizQuestion[];
}
