import type { ClassBand, Subject } from '../types/quiz';
import { HUMANITIES_QUESTIONS } from './questionsHumanities';
import { STEM_QUESTIONS } from './questionsStem';

export const QUESTION_BANK = [...STEM_QUESTIONS, ...HUMANITIES_QUESTIONS];

export const SUBJECTS: Subject[] = [
  'Mathematics',
  'Science',
  'English',
  'History & Geography',
  'Computer Science',
  'General Knowledge',
];

export const CLASS_BANDS: { value: ClassBand; label: string; min: number; max: number }[] = [
  { value: 'all', label: 'All Classes (1–12)', min: 1, max: 12 },
  { value: '1-2', label: 'Classes 1–2 (Early Primary)', min: 1, max: 2 },
  { value: '3-4', label: 'Classes 3–4 (Primary)', min: 3, max: 4 },
  { value: '5-6', label: 'Classes 5–6 (Upper Primary)', min: 5, max: 6 },
  { value: '7-8', label: 'Classes 7–8 (Middle School)', min: 7, max: 8 },
  { value: '9-10', label: 'Classes 9–10 (High School)', min: 9, max: 10 },
  { value: '11-12', label: 'Classes 11–12 (Senior Secondary)', min: 11, max: 12 },
];

export function formatClassBand(band: ClassBand): string {
  const found = CLASS_BANDS.find((c) => c.value === band);
  return found ? found.label.split(' (')[0] : 'Classes 1–12';
}
