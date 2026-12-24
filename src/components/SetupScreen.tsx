import { Check, History, Play, Trash2 } from 'lucide-react';
import { CLASS_BANDS, SUBJECTS } from '../data/questions';
import type {
  ClassBand,
  DifficultyFilter,
  QuizConfig,
  SavedSession,
  SubjectFilter,
  TimerMode,
} from '../types/quiz';
import type { TopicOption } from '../utils/quizEngine';

interface SetupScreenProps {
  config: QuizConfig;
  availableTopics: TopicOption[];
  availableCount: number;
  hasProceduralMath: boolean;
  validationError: string | null;
  history: SavedSession[];
  onChange: (patch: Partial<QuizConfig>) => void;
  onSelectAllTopics: () => void;
  onClearTopics: () => void;
  onToggleTopic: (topic: string) => void;
  onStart: () => void;
  onClearHistory: () => void;
}

const DIFFICULTY_OPTIONS: { value: DifficultyFilter; label: string }[] = [
  { value: 'mixed', label: 'Mixed' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

const TIMER_OPTIONS: { value: TimerMode; label: string }[] = [
  { value: 'per_30', label: '30s / Q' },
  { value: 'per_15', label: '15s / Q' },
  { value: 'per_60', label: '60s / Q' },
  { value: 'quiz_total', label: 'Whole Quiz' },
  { value: 'none', label: 'No Timer' },
];

const PRESET_COUNTS = [5, 10, 15, 20];

export function SetupScreen({
  config,
  availableTopics,
  availableCount,
  hasProceduralMath,
  validationError,
  history,
  onChange,
  onSelectAllTopics,
  onClearTopics,
  onToggleTopic,
  onStart,
  onClearHistory,
}: SetupScreenProps) {
  const maxAllowed = hasProceduralMath ? 50 : Math.max(1, availableCount);
  const bestSession = history.reduce<SavedSession | null>(
    (best, item) => (!best || item.percentage > best.percentage ? item : best),
    null
  );

  const getDiffActiveClasses = (val: DifficultyFilter) => {
    if (val === 'easy') {
      return 'bg-[#15803d] text-white border-[#14532d] shadow-[0_3px_0_#14532d]';
    }
    if (val === 'medium') {
      return 'bg-[#ca8a04] text-white border-[#854d0e] shadow-[0_3px_0_#854d0e]';
    }
    if (val === 'hard') {
      return 'bg-[#b91c1c] text-white border-[#7f1d1d] shadow-[0_3px_0_#7f1d1d]';
    }
    return 'bg-[#1d4ed8] text-white border-[#0b2545] shadow-[0_3px_0_#0b2545]';
  };

  return (
    <main className="animate-fade-up rounded-[22px] border-[3px] border-[#facc15] bg-white p-5 shadow-[0_18px_40px_rgba(3,12,28,0.42)] sm:p-7">
      {/* Intro */}
      <div className="mb-5">
        <p className="mb-1 text-[0.8rem] font-bold tracking-wide text-[#1d4ed8]">
          Interactive Practice • Custom Setup
        </p>
        <h2 className="text-[clamp(1.45rem,4.2vw,1.95rem)] font-extrabold leading-tight text-[#0b2545] [text-wrap:balance]">
          Build Your Custom Quiz
        </h2>
        <p className="mt-1 text-[0.95rem] text-[#475569]">
          Pick your class level, subject, difficulty, topics, and timer to start practicing.
        </p>
      </div>

      {/* Controls Grid */}
      <div className="mb-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {/* Class Band */}
        <div className="rounded-[14px] border border-slate-200 bg-[#f8fafc] p-3.5">
          <label
            htmlFor="classBandSelect"
            className="mb-2 block text-[0.82rem] font-extrabold tracking-wide text-[#0b2545]"
          >
            Class / Grade Level
          </label>
          <select
            id="classBandSelect"
            value={config.classBand}
            onChange={(e) => onChange({ classBand: e.target.value as ClassBand })}
            className="w-full cursor-pointer rounded-[10px] border-2 border-[#1d4ed8] bg-white px-3 py-2.5 text-[0.95rem] font-bold text-[#0b2545] outline-none transition-shadow focus:border-[#eab308] focus:ring-4 focus:ring-[#facc15]/35"
          >
            {CLASS_BANDS.map((band) => (
              <option key={band.value} value={band.value}>
                {band.label}
              </option>
            ))}
          </select>
        </div>

        {/* Subject */}
        <div className="rounded-[14px] border border-slate-200 bg-[#f8fafc] p-3.5">
          <label
            htmlFor="subjectSelect"
            className="mb-2 block text-[0.82rem] font-extrabold tracking-wide text-[#0b2545]"
          >
            Subject
          </label>
          <select
            id="subjectSelect"
            value={config.subject}
            onChange={(e) => onChange({ subject: e.target.value as SubjectFilter })}
            className="w-full cursor-pointer rounded-[10px] border-2 border-[#1d4ed8] bg-white px-3 py-2.5 text-[0.95rem] font-bold text-[#0b2545] outline-none transition-shadow focus:border-[#eab308] focus:ring-4 focus:ring-[#facc15]/35"
          >
            <option value="All">All Subjects (Mixed)</option>
            {SUBJECTS.map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
        </div>

        {/* Difficulty */}
        <div className="rounded-[14px] border border-slate-200 bg-[#f8fafc] p-3.5">
          <span className="mb-2 block text-[0.82rem] font-extrabold tracking-wide text-[#0b2545]">
            Difficulty Level
          </span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Difficulty">
            {DIFFICULTY_OPTIONS.map((opt) => {
              const active = config.difficulty === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ difficulty: opt.value })}
                  className={`cursor-pointer whitespace-nowrap rounded-full border-2 px-3.5 py-1.5 text-[0.85rem] font-extrabold transition-all active:translate-y-[1px] ${
                    active
                      ? getDiffActiveClasses(opt.value)
                      : 'border-[#93c5fd] bg-white text-[#0b2545] hover:bg-[#e0ecff]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Timer Mode */}
        <div className="rounded-[14px] border border-slate-200 bg-[#f8fafc] p-3.5">
          <span className="mb-2 block text-[0.82rem] font-extrabold tracking-wide text-[#0b2545]">
            Timer Mode
          </span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Timer mode">
            {TIMER_OPTIONS.map((opt) => {
              const active = config.timerMode === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ timerMode: opt.value })}
                  className={`cursor-pointer whitespace-nowrap rounded-full border-2 px-3 py-1.5 text-[0.82rem] font-extrabold transition-all active:translate-y-[1px] ${
                    active
                      ? 'border-[#0b2545] bg-[#1d4ed8] text-white shadow-[0_3px_0_#0b2545]'
                      : 'border-[#93c5fd] bg-white text-[#0b2545] hover:bg-[#e0ecff]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Count */}
        <div className="rounded-[14px] border border-slate-200 bg-[#f8fafc] p-3.5 sm:col-span-2">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[0.82rem] font-extrabold tracking-wide text-[#0b2545]">
              Number of Questions
            </span>
            <span className="text-[0.78rem] font-semibold text-[#475569] tabular-nums">
              {hasProceduralMath
                ? 'Up to 50 (includes live generated math)'
                : `${availableCount} available in selection`}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {PRESET_COUNTS.map((count) => {
              const active = config.questionCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => onChange({ questionCount: count })}
                  className={`cursor-pointer whitespace-nowrap rounded-full border-2 px-4 py-1.5 text-[0.86rem] font-extrabold tabular-nums transition-all active:translate-y-[1px] ${
                    active
                      ? 'border-[#0b2545] bg-[#1d4ed8] text-white shadow-[0_3px_0_#0b2545]'
                      : 'border-[#93c5fd] bg-white text-[#0b2545] hover:bg-[#e0ecff]'
                  }`}
                >
                  {count}
                </button>
              );
            })}
            <div className="flex items-center gap-2 sm:ml-auto">
              <label
                htmlFor="customCountInput"
                className="text-[0.82rem] font-bold text-[#475569]"
              >
                Custom:
              </label>
              <input
                id="customCountInput"
                type="number"
                min={1}
                max={Math.max(1, maxAllowed)}
                value={config.questionCount}
                onChange={(e) => {
                  const val = Number.parseInt(e.target.value, 10);
                  onChange({
                    questionCount: Number.isNaN(val) ? 1 : Math.max(1, Math.min(50, val)),
                  });
                }}
                className="w-20 rounded-[10px] border-2 border-[#1d4ed8] bg-white px-2.5 py-1.5 text-center font-mono text-[0.92rem] font-bold text-[#0b2545] tabular-nums outline-none focus:border-[#eab308] focus:ring-4 focus:ring-[#facc15]/35"
              />
            </div>
          </div>
        </div>

        {/* Topics Grid */}
        <div className="rounded-[14px] border border-slate-200 bg-[#f8fafc] p-3.5 sm:col-span-2">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[0.82rem] font-extrabold tracking-wide text-[#0b2545]">
              Topics ({config.selectedTopics.length} of {availableTopics.length} selected)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSelectAllTopics}
                className="cursor-pointer rounded-full border border-[#eab308] bg-[#fef9c3] px-3 py-1 text-[0.74rem] font-extrabold text-[#0b2545] transition-colors hover:bg-[#facc15]"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={onClearTopics}
                className="cursor-pointer rounded-full border border-slate-300 bg-white px-3 py-1 text-[0.74rem] font-extrabold text-[#475569] transition-colors hover:bg-slate-100"
              >
                Clear
              </button>
            </div>
          </div>

          {availableTopics.length === 0 ? (
            <p className="py-3 text-center text-[0.88rem] font-semibold text-[#475569]">
              No questions match this exact Class, Subject, and Difficulty combination. Try selecting Mixed difficulty or All Classes.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
              {availableTopics.map((item) => {
                const selected = config.selectedTopics.includes(item.topic);
                return (
                  <button
                    key={item.topic}
                    type="button"
                    onClick={() => onToggleTopic(item.topic)}
                    aria-pressed={selected}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-[10px] border-2 px-3 py-2 text-left text-[0.83rem] font-bold transition-colors ${
                      selected
                        ? 'border-[#1d4ed8] bg-[#fef9c3] text-[#0b2545]'
                        : 'border-slate-200 bg-white text-[#0b2545] hover:border-[#1d4ed8] hover:bg-[#e0ecff]/60'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`grid h-4 w-4 shrink-0 place-items-center rounded border ${
                          selected
                            ? 'border-[#1d4ed8] bg-[#1d4ed8] text-white'
                            : 'border-slate-400 bg-white'
                        }`}
                        aria-hidden="true"
                      >
                        {selected && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                      <span className="truncate">{item.topic}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[0.74rem] font-bold text-[#475569] tabular-nums">
                      {item.supportsProcedural ? `${item.count}+` : item.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Options Bar */}
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-2.5 rounded-[14px] border border-dashed border-[#93c5fd] bg-[#f0f6ff] px-4 py-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-[0.86rem] font-bold text-[#0b2545]">
          <input
            type="checkbox"
            checked={config.shuffle}
            onChange={(e) => onChange({ shuffle: e.target.checked })}
            className="h-4 w-4 cursor-pointer accent-[#1d4ed8]"
          />
          Shuffle Questions &amp; Options
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 text-[0.86rem] font-bold text-[#0b2545]">
          <input
            type="checkbox"
            checked={config.showExplanations}
            onChange={(e) => onChange({ showExplanations: e.target.checked })}
            className="h-4 w-4 cursor-pointer accent-[#1d4ed8]"
          />
          Show Instant Explanations
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 text-[0.86rem] font-bold text-[#0b2545]">
          <input
            type="checkbox"
            checked={config.soundEnabled}
            onChange={(e) => onChange({ soundEnabled: e.target.checked })}
            className="h-4 w-4 cursor-pointer accent-[#1d4ed8]"
          />
          Sound Effects
        </label>
      </div>

      {/* Validation message */}
      {validationError && (
        <p
          role="alert"
          className="mb-3 rounded-[10px] border border-[#f87171] bg-[#fee2e2] px-3.5 py-2 text-[0.86rem] font-bold text-[#b91c1c]"
        >
          {validationError}
        </p>
      )}

      {/* Primary Start CTA */}
      <button
        type="button"
        onClick={onStart}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-[#0b2545] px-5 py-4 text-[1.02rem] font-extrabold text-[#facc15] shadow-[0_5px_0_#051326] transition-all hover:bg-[#1d4ed8] active:translate-y-[3px] active:shadow-[0_2px_0_#051326] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
      >
        <Play className="h-5 w-5 fill-current" />
        {availableCount === 0 && !hasProceduralMath
          ? 'Start Quiz'
          : `Start Quiz (${Math.min(
              config.questionCount,
              hasProceduralMath ? 50 : availableCount
            )} Questions)`}
      </button>

      {/* Saved Recent Progress */}
      {history.length > 0 && (
        <section className="mt-6 border-t border-slate-200 pt-4">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[0.84rem] font-extrabold text-[#0b2545]">
              <History className="h-4 w-4 text-[#1d4ed8]" />
              <span>Recent Practice Sessions</span>
              {bestSession && (
                <span className="font-semibold text-[#475569]">
                  · Personal best: {bestSession.percentage}%
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex cursor-pointer items-center gap-1 text-[0.76rem] font-bold text-[#475569] transition-colors hover:text-[#b91c1c]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
          <div className="divide-y divide-slate-100 rounded-[12px] border border-slate-200 bg-[#f8fafc] px-3">
            {history.slice(0, 4).map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2 text-[0.82rem]"
              >
                <div className="flex flex-wrap items-center gap-1.5 text-[#0b2545]">
                  <span className="font-bold">{s.subjectLabel}</span>
                  <span aria-hidden="true" className="text-slate-400">·</span>
                  <span className="text-[#475569]">{s.classLabel}</span>
                  <span aria-hidden="true" className="text-slate-400">·</span>
                  <span className="capitalize text-[#475569]">{s.difficultyLabel}</span>
                </div>
                <div className="flex items-center gap-2 font-mono font-bold tabular-nums">
                  <span
                    className={
                      s.percentage >= 80
                        ? 'text-[#15803d]'
                        : s.percentage >= 50
                        ? 'text-[#b45309]'
                        : 'text-[#b91c1c]'
                    }
                  >
                    {s.correct}/{s.total} ({s.percentage}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
