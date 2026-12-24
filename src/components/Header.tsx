import { ArrowLeft, Timer, Zap } from 'lucide-react';
import { formatTime } from '../utils/quizEngine';

interface HeaderProps {
  showQuizControls: boolean;
  showBackToSetup: boolean;
  showTimer: boolean;
  timerSeconds: number;
  timerRatio: number; // 0 to 1
  score: number;
  onBackToSetup: () => void;
}

export function Header({
  showQuizControls,
  showBackToSetup,
  showTimer,
  timerSeconds,
  timerRatio,
  score,
  onBackToSetup,
}: HeaderProps) {
  const timerState =
    timerSeconds <= 5 || timerRatio <= 0.18
      ? 'danger'
      : timerSeconds <= 10 || timerRatio <= 0.35
      ? 'warn'
      : 'normal';

  const timerClasses =
    timerState === 'danger'
      ? 'bg-[#fee2e2] text-[#b91c1c] border-[#ef4444] animate-timer-pulse'
      : timerState === 'warn'
      ? 'bg-[#fef3c7] text-[#b45309] border-[#f59e0b]'
      : 'bg-white/15 text-[#facc15] border-[#facc15]';

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border-2 border-[#facc15]/50 bg-[#0b2545]/75 px-4 py-3 text-white backdrop-blur-md sm:px-5">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-[#facc15] text-[#0b2545] shadow-[0_4px_0_#b45309]"
          aria-hidden="true"
        >
          <Zap className="h-6 w-6 fill-current" strokeWidth={2.5} />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-[clamp(1.08rem,3.2vw,1.35rem)] font-extrabold leading-tight tracking-tight">
            Quiz Studio
          </h1>
          <p className="truncate text-[0.78rem] font-semibold text-[#facc15]">
            Classes 1–12 • Multi-Subject Interactive Practice
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {showQuizControls && showTimer && (
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 font-mono text-[0.86rem] font-extrabold tabular-nums transition-colors duration-200 ${timerClasses}`}
            aria-live="polite"
            aria-label={`Time remaining ${formatTime(timerSeconds)}`}
          >
            <Timer className="h-4 w-4 shrink-0" />
            <span>{formatTime(timerSeconds)}</span>
          </div>
        )}

        {showQuizControls && (
          <div
            className="whitespace-nowrap rounded-full bg-[#facc15] px-3.5 py-1.5 text-[0.86rem] font-extrabold text-[#0b2545] shadow-[0_3px_0_rgba(180,83,9,0.45)] tabular-nums"
            aria-live="polite"
          >
            Score: {score}
          </div>
        )}

        {showBackToSetup && (
          <button
            type="button"
            onClick={onBackToSetup}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#facc15]/60 bg-white/12 px-3.5 py-1.5 text-[0.82rem] font-bold text-white transition-colors hover:bg-[#facc15]/22 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#facc15]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Setup
          </button>
        )}
      </div>
    </header>
  );
}
