import { generateMathQuestion } from '../data/mathGenerator';
import { CLASS_BANDS, QUESTION_BANK } from '../data/questions';
import type {
  ClassBand,
  Difficulty,
  DifficultyFilter,
  QuizConfig,
  QuizQuestion,
  SavedSession,
  SubjectFilter,
  TimerMode,
} from '../types/quiz';

const STORAGE_KEY = 'quiz_studio_history_v1';
const MAX_HISTORY = 12;

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function classBandMatches(
  question: QuizQuestion,
  band: ClassBand
): boolean {
  if (band === 'all') return true;
  const info = CLASS_BANDS.find((b) => b.value === band);
  if (!info) return true;
  return question.minClass <= info.max && question.maxClass >= info.min;
}

export function getFilteredPool(
  classBand: ClassBand,
  subject: SubjectFilter,
  difficulty: DifficultyFilter
): QuizQuestion[] {
  return QUESTION_BANK.filter((q) => {
    if (!classBandMatches(q, classBand)) return false;
    if (subject !== 'All' && q.subject !== subject) return false;
    if (difficulty !== 'mixed' && q.difficulty !== difficulty) return false;
    return true;
  });
}

export interface TopicOption {
  topic: string;
  subject: string;
  count: number;
  supportsProcedural: boolean;
}

const PROCEDURAL_MATH_TOPICS = new Set([
  'Arithmetic',
  'Fractions & Decimals',
  'Geometry',
  'Algebra',
]);

export function getAvailableTopics(
  classBand: ClassBand,
  subject: SubjectFilter,
  difficulty: DifficultyFilter
): TopicOption[] {
  const pool = getFilteredPool(classBand, subject, difficulty);
  const map = new Map<string, TopicOption>();

  for (const q of pool) {
    const existing = map.get(q.topic);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(q.topic, {
        topic: q.topic,
        subject: q.subject,
        count: 1,
        supportsProcedural:
          q.subject === 'Mathematics' && PROCEDURAL_MATH_TOPICS.has(q.topic),
      });
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.topic.localeCompare(b.topic)
  );
}

function shuffleQuestionOptions(q: QuizQuestion): QuizQuestion {
  const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }));
  const shuffled = shuffleArray(indexed);
  return {
    ...q,
    options: shuffled.map((item) => item.text) as [string, string, string, string],
    correctIndex: shuffled.findIndex((item) => item.isCorrect),
  };
}

export function buildQuizQuestions(config: QuizConfig): QuizQuestion[] {
  const basePool = getFilteredPool(
    config.classBand,
    config.subject,
    config.difficulty
  ).filter((q) => config.selectedTopics.includes(q.topic));

  let chosen = config.shuffle ? shuffleArray(basePool) : [...basePool];

  // Supplement with fresh procedural math questions if selected topics include procedural math
  const proceduralTopics = config.selectedTopics.filter((t) =>
    PROCEDURAL_MATH_TOPICS.has(t)
  );

  if (chosen.length < config.questionCount && proceduralTopics.length > 0) {
    const needed = config.questionCount - chosen.length;
    const diffList: Difficulty[] =
      config.difficulty === 'mixed'
        ? ['easy', 'medium', 'hard']
        : [config.difficulty];
    const seenPrompts = new Set(chosen.map((q) => q.question));

    let attempts = 0;
    let seq = 1;
    while (chosen.length < config.questionCount && attempts < needed * 8) {
      attempts += 1;
      const topic = proceduralTopics[seq % proceduralTopics.length];
      const diff = diffList[seq % diffList.length];
      const generated = generateMathQuestion(config.classBand, diff, topic, seq);
      seq += 1;
      if (!seenPrompts.has(generated.question)) {
        seenPrompts.add(generated.question);
        chosen.push(generated);
      }
    }
  }

  chosen = chosen.slice(0, config.questionCount);

  if (config.shuffle) {
    chosen = shuffleArray(chosen).map(shuffleQuestionOptions);
  }

  return chosen;
}

export function getPerQuestionSeconds(mode: TimerMode): number | null {
  switch (mode) {
    case 'per_15':
      return 15;
    case 'per_30':
      return 30;
    case 'per_60':
      return 60;
    default:
      return null;
  }
}

export function getWholeQuizSeconds(questionCount: number): number {
  return Math.max(45, questionCount * 25);
}

export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function loadSavedSessions(): SavedSession[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSession(session: SavedSession): SavedSession[] {
  const current = loadSavedSessions();
  const next = [session, ...current].slice(0, MAX_HISTORY);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota failures
  }
  return next;
}

export function clearSavedSessions(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
