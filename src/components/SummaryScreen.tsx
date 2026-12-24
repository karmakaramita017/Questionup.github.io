import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  RotateCcw,
  Settings2,
  Star,
  Target,
  XCircle,
} from 'lucide-react';
import type { AnswerRecord } from '../types/quiz';
import { formatTime } from '../utils/quizEngine';

interface SummaryScreenProps {
  answers: AnswerRecord[];
  totalTimeSeconds: number;
  bestStreak: number;
  classLabel: string;
  subjectLabel: string;
  onRetryMissed: () => void;
  onPlayAgain: () => void;
  onBackToSetup: () => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function SummaryScreen({
  answers,
  totalTimeSeconds,
  bestStreak,
  classLabel,
  subjectLabel,
  onRetryMissed,
  onPlayAgain,
  onBackToSetup,
}: SummaryScreenProps) {
  const [reviewFilter, setReviewFilter] = useState<'missed' | 'all'>('missed');

  const total = answers.length;
  const correct = answers.filter((a) => a.status === 'correct').length;
  const wrong = answers.filter((a) => a.status === 'wrong').length;
  const skippedOrTimeout = answers.filter(
    (a) => a.status === 'skipped' || a.status === 'timeout'
  ).length;
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

  const stars = percentage >= 85 ? 3 : percentage >= 55 ? 2 : percentage >= 25 ? 1 : 0;
  const badgeText =
    percentage >= 90
      ? 'Quiz Champion'
      : percentage >= 75
      ? 'Great Job!'
      : percentage >= 50
      ? 'Solid Effort'
      : 'Keep Practicing';

  const summaryMessage =
    percentage >= 90
      ? 'Outstanding mastery across this session. Ready to level up the difficulty?'
      : percentage >= 75
      ? 'Strong accuracy and steady pacing. Review the few missed items below to reach 100%.'
      : percentage >= 50
      ? 'Good foundation! Check the explanations below and retry missed questions.'
      : 'Every practice run builds confidence. Review the answers below and give it another shot.';

  const topicBreakdown = useMemo(() => {
    const map = new Map<string, { topic: string; correct: number; total: number }>();
    for (const ans of answers) {
      const existing = map.get(ans.question.topic);
      if (existing) {
        existing.total += 1;
        if (ans.status === 'correct') existing.correct += 1;
      } else {
        map.set(ans.question.topic, {
          topic: ans.question.topic,
          correct: ans.status === 'correct' ? 1 : 0,
          total: 1,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.topic.localeCompare(b.topic));
  }, [answers]);

  const missedCount = answers.filter((a) => a.status !== 'correct').length;
  const displayedAnswers =
    reviewFilter === 'missed'
      ? answers.filter((a) => a.status !== 'correct')
      : answers;

  return (
    <main className="animate-fade-up rounded-[22px] border-[3px] border-[#facc15] bg-white p-5 shadow-[0_18px_40px_rgba(3,12,28,0.42)] sm:p-7">
      {/* Header */}
      <div className="mb-6 text-center">
        <div
          className="mb-2 flex items-center justify-center gap-2"
          aria-label={`${stars} out of 3 stars`}
        >
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              className={`h-8 w-8 transition-transform ${
                n <= stars
                  ? 'fill-[#facc15] text-[#ca8a04]'
                  : 'fill-slate-100 text-slate-300'
              }`}
            />
          ))}
        </div>

        <p className="mb-3 inline-block rounded-full bg-[#facc15] px-4 py-1 text-[0.86rem] font-extrabold text-[#0b2545]">
          {badgeText}
        </p>

        {/* Score Circle */}
        <div className="mx-auto mb-3 flex h-32 w-32 flex-col items-center justify-center rounded-full border-[6px] border-[#facc15] bg-[#0b2545] text-white shadow-[0_8px_22px_rgba(11,37,69,0.28)]">
          <span className="font-mono text-[1.9rem] font-extrabold leading-none text-[#facc15] tabular-nums">
            {correct}/{total}
          </span>
          <span className="mt-1 font-mono text-[0.9rem] font-bold tabular-nums">
            {percentage}%
          </span>
        </div>

        <p className="mx-auto max-w-lg text-[0.96rem] font-semibold text-[#475569]">
          {summaryMessage}
        </p>

        {/* Summary Stats */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-y border-slate-200 py-3 text-[0.84rem] font-bold text-[#0b2545] tabular-nums">
          <span>
            Subject: <span className="text-[#1d4ed8]">{subjectLabel}</span>
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>{classLabel}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-[#15803d]">Correct: {correct}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-[#b91c1c]">Wrong: {wrong}</span>
          {skippedOrTimeout > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-[#b45309]">Skipped/Timeout: {skippedOrTimeout}</span>
            </>
          )}
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>Time: {formatTime(totalTimeSeconds)}</span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span>Best streak: {bestStreak}</span>
        </div>
      </div>

      {/* Topic Breakdown */}
      {topicBreakdown.length > 1 && (
        <section className="mb-6">
          <h3 className="mb-2.5 text-[1rem] font-extrabold text-[#0b2545]">
            Topic Accuracy
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {topicBreakdown.map((item) => {
              const pct = Math.round((item.correct / item.total) * 100);
              return (
                <div
                  key={item.topic}
                  className="rounded-[12px] border border-slate-200 bg-[#f8fafc] p-3"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-[0.83rem] font-bold">
                    <span className="truncate text-[#0b2545]">{item.topic}</span>
                    <span className="shrink-0 font-mono text-[#1d4ed8] tabular-nums">
                      {item.correct}/{item.total} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#e0ecff]">
                    <div
                      className={`h-full rounded-full ${
                        pct >= 80
                          ? 'bg-[#16a34a]'
                          : pct >= 50
                          ? 'bg-[#f59e0b]'
                          : 'bg-[#ef4444]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Review Answers */}
      <section className="mb-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[1.02rem] font-extrabold text-[#0b2545]">
            Review Answers
          </h3>
          <div className="flex items-center gap-1 rounded-lg bg-[#e0ecff] p-1">
            <button
              type="button"
              onClick={() => setReviewFilter('missed')}
              className={`cursor-pointer rounded-md px-3 py-1 text-[0.78rem] font-extrabold transition-colors ${
                reviewFilter === 'missed'
                  ? 'bg-[#0b2545] text-[#facc15]'
                  : 'text-[#0b2545] hover:bg-white/60'
              }`}
            >
              Missed ({missedCount})
            </button>
            <button
              type="button"
              onClick={() => setReviewFilter('all')}
              className={`cursor-pointer rounded-md px-3 py-1 text-[0.78rem] font-extrabold transition-colors ${
                reviewFilter === 'all'
                  ? 'bg-[#0b2545] text-[#facc15]'
                  : 'text-[#0b2545] hover:bg-white/60'
              }`}
            >
              All ({total})
            </button>
          </div>
        </div>

        {displayedAnswers.length === 0 ? (
          <div className="flex items-center justify-center gap-2 rounded-[14px] border border-[#4ade80] bg-[#dcfce7] p-4 text-[0.92rem] font-bold text-[#14532d]">
            <CheckCircle2 className="h-5 w-5 text-[#15803d]" />
            Perfect score — no missed questions to review!
          </div>
        ) : (
          <div className="space-y-2.5">
            {displayedAnswers.map((ans, idx) => {
              const isCorrect = ans.status === 'correct';
              const yourAnswerText =
                ans.selectedIndex !== null
                  ? `${LETTERS[ans.selectedIndex]}. ${ans.question.options[ans.selectedIndex]}`
                  : ans.status === 'timeout'
                  ? 'Timed out (no answer)'
                  : 'Skipped';

              return (
                <article
                  key={`${ans.question.id}-${idx}`}
                  className={`rounded-[14px] border p-3.5 text-[0.9rem] ${
                    isCorrect
                      ? 'border-[#4ade80] bg-[#f0fdf4]'
                      : 'border-[#eab308] bg-[#fefce8]'
                  }`}
                >
                  <p className="mb-1.5 font-extrabold text-[#0b2545]">
                    {ans.question.question}
                  </p>
                  <p
                    className={`mb-0.5 flex items-center gap-1.5 font-bold ${
                      isCorrect ? 'text-[#15803d]' : 'text-[#b91c1c]'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0" />
                    )}
                    <span>Your answer: {yourAnswerText}</span>
                  </p>
                  {!isCorrect && (
                    <p className="mb-1 flex items-center gap-1.5 font-extrabold text-[#15803d]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        Correct answer: {LETTERS[ans.question.correctIndex]}.{' '}
                        {ans.question.options[ans.question.correctIndex]}
                      </span>
                    </p>
                  )}
                  <p className="mt-1 text-[0.84rem] text-[#475569]">
                    {ans.question.explanation}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Action Buttons */}
      <div
        className={`grid grid-cols-1 gap-2.5 ${
          missedCount > 0 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
        }`}
      >
        {missedCount > 0 && (
          <button
            type="button"
            onClick={onRetryMissed}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-[#facc15] px-4 py-3.5 text-[0.94rem] font-extrabold text-[#0b2545] shadow-[0_5px_0_#b45309] transition-all hover:bg-[#fde047] active:translate-y-[3px] active:shadow-[0_2px_0_#b45309]"
          >
            <Target className="h-4 w-4" />
            Retry Missed ({missedCount})
          </button>
        )}

        <button
          type="button"
          onClick={onPlayAgain}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-[#0b2545] px-4 py-3.5 text-[0.94rem] font-extrabold text-[#facc15] shadow-[0_5px_0_#051326] transition-all hover:bg-[#1d4ed8] active:translate-y-[3px] active:shadow-[0_2px_0_#051326]"
        >
          <RotateCcw className="h-4 w-4" />
          Play Again
        </button>

        <button
          type="button"
          onClick={onBackToSetup}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[14px] border-2 border-[#1d4ed8] bg-[#e0ecff] px-4 py-3.5 text-[0.94rem] font-extrabold text-[#0b2545] shadow-[0_4px_0_rgba(29,78,216,0.25)] transition-all hover:bg-[#dbeafe] active:translate-y-[2px]"
        >
          <Settings2 className="h-4 w-4" />
          New Custom Quiz
        </button>
      </div>
    </main>
  );
}
