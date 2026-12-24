import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  SkipForward,
  XCircle,
} from 'lucide-react';
import type { AnswerRecord, QuizQuestion } from '../types/quiz';

interface QuizScreenProps {
  question: QuizQuestion;
  questionIndex: number;
  totalQuestions: number;
  currentAnswer: AnswerRecord | null;
  streak: number;
  showTimerBar: boolean;
  timerRatio: number;
  showExplanations: boolean;
  isLastQuestion: boolean;
  onSelectOption: (index: number) => void;
  onSkip: () => void;
  onNext: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function QuizScreen({
  question,
  questionIndex,
  totalQuestions,
  currentAnswer,
  streak,
  showTimerBar,
  timerRatio,
  showExplanations,
  isLastQuestion,
  onSelectOption,
  onSkip,
  onNext,
}: QuizScreenProps) {
  const answered = currentAnswer !== null;
  const progressPct = ((questionIndex + (answered ? 1 : 0)) / totalQuestions) * 100;
  const hasLongOptions = question.options.some((o) => o.length > 26);

  const timerBarColor =
    timerRatio <= 0.18
      ? 'bg-[#ef4444]'
      : timerRatio <= 0.35
      ? 'bg-[#f59e0b]'
      : 'bg-[#16a34a]';

  const diffColor =
    question.difficulty === 'easy'
      ? 'text-[#15803d]'
      : question.difficulty === 'medium'
      ? 'text-[#b45309]'
      : 'text-[#b91c1c]';

  const getOptionStateClasses = (idx: number) => {
    if (!answered) {
      return 'border-[#93c5fd] bg-[#f8fafc] text-[#0b2545] hover:-translate-y-0.5 hover:border-[#0b2545] hover:bg-[#fef9c3] cursor-pointer';
    }
    if (idx === question.correctIndex) {
      return 'border-[#4ade80] bg-[#dcfce7] text-[#15803d] cursor-default';
    }
    if (idx === currentAnswer?.selectedIndex) {
      return 'border-[#f87171] bg-[#fee2e2] text-[#b91c1c] cursor-default';
    }
    return 'border-slate-200 bg-slate-50 text-slate-500 opacity-65 cursor-default';
  };

  const getLetterClasses = (idx: number) => {
    if (!answered) {
      return 'bg-[#0b2545] text-[#facc15]';
    }
    if (idx === question.correctIndex) {
      return 'bg-[#15803d] text-white';
    }
    if (idx === currentAnswer?.selectedIndex) {
      return 'bg-[#b91c1c] text-white';
    }
    return 'bg-slate-400 text-white';
  };

  return (
    <main
      key={question.id}
      className="animate-fade-up rounded-[22px] border-[3px] border-[#facc15] bg-white p-5 shadow-[0_18px_40px_rgba(3,12,28,0.42)] sm:p-7"
    >
      {/* Quiet unboxed metadata line */}
      <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8rem] font-bold text-[#475569]">
        <span className="text-[#0b2545]">{question.subject}</span>
        <span aria-hidden="true">·</span>
        <span>{question.topic}</span>
        <span aria-hidden="true">·</span>
        <span>
          Classes {question.minClass}–{question.maxClass}
        </span>
        <span aria-hidden="true">·</span>
        <span className={`capitalize ${diffColor}`}>{question.difficulty}</span>
      </div>

      {/* Progress Row */}
      <div className="mb-2 flex items-center justify-between gap-2 text-[0.88rem] font-extrabold text-[#0b2545]">
        <span className="tabular-nums">
          Question {questionIndex + 1} of {totalQuestions}
        </span>
        <div className="flex items-center gap-3 tabular-nums">
          {streak >= 2 && (
            <span className="inline-flex items-center gap-1 text-[#b45309]">
              <Flame className="h-4 w-4 fill-[#f59e0b] text-[#b45309]" />
              {streak} streak
            </span>
          )}
          <span className="font-mono text-[#1d4ed8]">
            {Math.round(progressPct)}%
          </span>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="mb-3 h-3 w-full overflow-hidden rounded-full border border-[#93c5fd] bg-[#e0ecff]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#1d4ed8] to-[#facc15] transition-all duration-300"
          style={{ width: `${Math.min(100, progressPct)}%` }}
        />
      </div>

      {/* Live Timer Bar */}
      {showTimerBar && (
        <div
          className="mb-4 h-[7px] w-full overflow-hidden rounded-full bg-slate-200"
          aria-hidden="true"
        >
          <div
            className={`h-full rounded-full transition-all duration-200 ${timerBarColor}`}
            style={{ width: `${Math.max(0, Math.min(100, timerRatio * 100))}%` }}
          />
        </div>
      )}

      {/* Question Text */}
      <h2 className="mb-5 text-[clamp(1.15rem,3.4vw,1.42rem)] font-extrabold leading-snug text-[#0b2545] [text-wrap:balance]">
        {question.question}
      </h2>

      {/* Options Grid */}
      <div
        className={`mb-5 grid grid-cols-1 gap-2.5 ${
          hasLongOptions ? '' : 'sm:grid-cols-2'
        }`}
      >
        {question.options.map((opt, idx) => (
          <button
            key={`${question.id}-opt-${idx}`}
            type="button"
            disabled={answered}
            onClick={() => onSelectOption(idx)}
            className={`flex w-full items-center gap-3 rounded-[14px] border-2 px-3.5 py-3 text-left text-[0.97rem] font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8] ${getOptionStateClasses(
              idx
            )}`}
          >
            <span
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-[9px] text-[0.84rem] font-extrabold transition-colors ${getLetterClasses(
                idx
              )}`}
            >
              {LETTERS[idx]}
            </span>
            <span className="flex-1 leading-snug">{opt}</span>
            {answered && idx === question.correctIndex && (
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-[#15803d]"
                aria-label="Correct answer"
              />
            )}
            {answered &&
              idx === currentAnswer?.selectedIndex &&
              idx !== question.correctIndex && (
                <XCircle
                  className="h-5 w-5 shrink-0 text-[#b91c1c]"
                  aria-label="Your incorrect choice"
                />
              )}
          </button>
        ))}
      </div>

      {/* Instant Feedback Box */}
      {answered && (
        <div
          role="status"
          aria-live="polite"
          className={`animate-fade-up mb-4 rounded-[14px] border p-4 text-[0.94rem] ${
            currentAnswer.status === 'correct'
              ? 'border-[#4ade80] bg-[#dcfce7] text-[#14532d]'
              : 'border-[#f87171] bg-[#fee2e2] text-[#7f1d1d]'
          }`}
        >
          <div className="mb-1 flex items-center gap-2 font-extrabold">
            {currentAnswer.status === 'correct' ? (
              <>
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#15803d]" />
                <span>Correct Answer!</span>
              </>
            ) : currentAnswer.status === 'timeout' ? (
              <>
                <Clock className="h-5 w-5 shrink-0 text-[#b91c1c]" />
                <span>
                  Time&apos;s up — Correct answer: {LETTERS[question.correctIndex]}.{' '}
                  {question.options[question.correctIndex]}
                </span>
              </>
            ) : currentAnswer.status === 'skipped' ? (
              <>
                <SkipForward className="h-5 w-5 shrink-0 text-[#b91c1c]" />
                <span>
                  Skipped — Correct answer: {LETTERS[question.correctIndex]}.{' '}
                  {question.options[question.correctIndex]}
                </span>
              </>
            ) : (
              <>
                <XCircle className="h-5 w-5 shrink-0 text-[#b91c1c]" />
                <span>
                  Not quite — Correct answer: {LETTERS[question.correctIndex]}.{' '}
                  {question.options[question.correctIndex]}
                </span>
              </>
            )}
          </div>
          {showExplanations && (
            <p className="mt-1 leading-relaxed opacity-95">{question.explanation}</p>
          )}
        </div>
      )}

      {/* Action Bar */}
      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        {!answered ? (
          <>
            <p className="text-center text-[0.78rem] font-semibold text-[#64748b] sm:text-left">
              Tip: Press A–D (or 1–4) on your keyboard to answer
            </p>
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[12px] border-2 border-[#93c5fd] bg-[#e0ecff] px-4 py-2.5 text-[0.9rem] font-extrabold text-[#0b2545] transition-colors hover:bg-[#dbeafe] sm:w-auto"
            >
              <SkipForward className="h-4 w-4" />
              Skip Question
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-[#0b2545] px-6 py-3.5 text-[1rem] font-extrabold text-[#facc15] shadow-[0_5px_0_#051326] transition-all hover:bg-[#1d4ed8] active:translate-y-[3px] active:shadow-[0_2px_0_#051326] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4ed8]"
          >
            {isLastQuestion ? 'Finish & View Results' : 'Next Question'}
            <ArrowRight className="h-5 w-5" />
          </button>
        )}
      </div>
    </main>
  );
}
