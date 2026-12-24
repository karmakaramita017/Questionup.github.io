export type Difficulty = 'easy' | 'medium' | 'hard';
export type DifficultyFilter = Difficulty | 'mixed';

export type Subject =
  | 'Mathematics'
  | 'Science'
  | 'English'
  | 'History & Geography'
  | 'Computer Science'
  | 'General Knowledge';

export type SubjectFilter = Subject | 'All';

export type ClassBand =
  | 'all'
  | '1-2'
  | '3-4'
  | '5-6'
  | '7-8'
  | '9-10'
  | '11-12';

export type TimerMode =
  | 'per_15'
  | 'per_30'
  | 'per_60'
  | 'quiz_total'
  | 'none';

export interface QuizQuestion {
  id: string;
  subject: Subject;
  topic: string;
  minClass: number;
  maxClass: number;
  difficulty: Difficulty;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface QuizConfig {
  classBand: ClassBand;
  subject: SubjectFilter;
  difficulty: DifficultyFilter;
  selectedTopics: string[];
  questionCount: number;
  timerMode: TimerMode;
  shuffle: boolean;
  soundEnabled: boolean;
  showExplanations: boolean;
}

export interface AnswerRecord {
  question: QuizQuestion;
  selectedIndex: number | null; // null if skipped or timed out
  status: 'correct' | 'wrong' | 'timeout' | 'skipped';
  timeSpentSeconds: number;
}

export interface SavedSession {
  id: string;
  dateIso: string;
  classLabel: string;
  subjectLabel: string;
  difficultyLabel: string;
  correct: number;
  total: number;
  percentage: number;
  durationSeconds: number;
  bestStreak: number;
}

export type AppScreen = 'setup' | 'quiz' | 'summary';
