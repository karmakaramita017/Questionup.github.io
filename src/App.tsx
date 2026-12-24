import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { QuizScreen } from './components/QuizScreen';
import { SetupScreen } from './components/SetupScreen';
import { SummaryScreen } from './components/SummaryScreen';
import { formatClassBand } from './data/questions';
import type {
  AnswerRecord,
  AppScreen,
  QuizConfig,
  QuizQuestion,
  SavedSession,
} from './types/quiz';
import {
  buildQuizQuestions,
  clearSavedSessions,
  getAvailableTopics,
  getPerQuestionSeconds,
  getWholeQuizSeconds,
  loadSavedSessions,
  saveSession,
} from './utils/quizEngine';
import {
  playCompleteSound,
  playCorrectSound,
  playTickWarningSound,
  playWrongSound,
} from './utils/sound';

const INITIAL_TOPICS = getAvailableTopics('all', 'All', 'mixed').map((t) => t.topic);

const DEFAULT_CONFIG: QuizConfig = {
  classBand: 'all',
  subject: 'All',
  difficulty: 'mixed',
  selectedTopics: INITIAL_TOPICS,
  questionCount: 10,
  timerMode: 'per_30',
  shuffle: true,
  soundEnabled: true,
  showExplanations: true,
};

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('setup');
  const [config, setConfig] = useState<QuizConfig>(DEFAULT_CONFIG);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedSession[]>(() => loadSavedSessions());

  // Active quiz session state
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState<AnswerRecord | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  // Timers
  const [timerSeconds, setTimerSeconds] = useState(30);
  const [timerTotalSeconds, setTimerTotalSeconds] = useState(30);
  const [elapsedQuizSeconds, setElapsedQuizSeconds] = useState(0);
  const questionStartRef = useRef<number>(Date.now());
  const quizStartRef = useRef<number>(Date.now());

  const availableTopics = useMemo(
    () => getAvailableTopics(config.classBand, config.subject, config.difficulty),
    [config.classBand, config.subject, config.difficulty]
  );

  const selectedTopicObjects = useMemo(
    () => availableTopics.filter((t) => config.selectedTopics.includes(t.topic)),
    [availableTopics, config.selectedTopics]
  );

  const availableCount = useMemo(
    () => selectedTopicObjects.reduce((sum, t) => sum + t.count, 0),
    [selectedTopicObjects]
  );

  const hasProceduralMath = useMemo(
    () => selectedTopicObjects.some((t) => t.supportsProcedural),
    [selectedTopicObjects]
  );

  const handleConfigChange = useCallback((patch: Partial<QuizConfig>) => {
    setValidationError(null);
    setConfig((prev) => {
      const next = { ...prev, ...patch };
      const filterChanged =
        patch.classBand !== undefined ||
        patch.subject !== undefined ||
        patch.difficulty !== undefined;

      if (filterChanged) {
        const nextTopics = getAvailableTopics(
          next.classBand,
          next.subject,
          next.difficulty
        );
        next.selectedTopics = nextTopics.map((t) => t.topic);
      }
      return next;
    });
  }, []);

  const handleToggleTopic = useCallback((topic: string) => {
    setValidationError(null);
    setConfig((prev) => {
      const exists = prev.selectedTopics.includes(topic);
      return {
        ...prev,
        selectedTopics: exists
          ? prev.selectedTopics.filter((t) => t !== topic)
          : [...prev.selectedTopics, topic],
      };
    });
  }, []);

  const handleSelectAllTopics = useCallback(() => {
    setValidationError(null);
    setConfig((prev) => ({
      ...prev,
      selectedTopics: availableTopics.map((t) => t.topic),
    }));
  }, [availableTopics]);

  const handleClearTopics = useCallback(() => {
    setConfig((prev) => ({ ...prev, selectedTopics: [] }));
  }, []);

  const startSessionWithQuestions = useCallback(
    (builtQuestions: QuizQuestion[], activeConfig: QuizConfig) => {
      if (builtQuestions.length === 0) return;
      setQuestions(builtQuestions);
      setCurrentIndex(0);
      setAnswers([]);
      setCurrentAnswer(null);
      setScore(0);
      setStreak(0);
      setBestStreak(0);
      setElapsedQuizSeconds(0);
      quizStartRef.current = Date.now();
      questionStartRef.current = Date.now();

      const perQ = getPerQuestionSeconds(activeConfig.timerMode);
      if (perQ !== null) {
        setTimerSeconds(perQ);
        setTimerTotalSeconds(perQ);
      } else if (activeConfig.timerMode === 'quiz_total') {
        const total = getWholeQuizSeconds(builtQuestions.length);
        setTimerSeconds(total);
        setTimerTotalSeconds(total);
      } else {
        setTimerSeconds(0);
        setTimerTotalSeconds(0);
      }

      setScreen('quiz');
    },
    []
  );

  const handleStartQuiz = useCallback(() => {
    if (config.selectedTopics.length === 0) {
      setValidationError('Please select at least one topic to start your quiz.');
      return;
    }
    if (!Number.isFinite(config.questionCount) || config.questionCount < 1) {
      setValidationError('Please enter at least 1 question.');
      return;
    }
    const maxCap = hasProceduralMath ? 50 : availableCount;
    if (maxCap === 0) {
      setValidationError('No questions match your current filters. Try widening the class or difficulty.');
      return;
    }

    const effectiveCount = Math.min(config.questionCount, maxCap);
    const built = buildQuizQuestions({ ...config, questionCount: effectiveCount });
    if (built.length === 0) {
      setValidationError('Could not build questions for that selection.');
      return;
    }
    setValidationError(null);
    startSessionWithQuestions(built, config);
  }, [availableCount, config, hasProceduralMath, startSessionWithQuestions]);

  const finishQuiz = useCallback(
    (finalAnswers: AnswerRecord[]) => {
      const duration = Math.max(
        1,
        Math.round((Date.now() - quizStartRef.current) / 1000)
      );
      setElapsedQuizSeconds(duration);
      setAnswers(finalAnswers);
      setScreen('summary');

      const correctCount = finalAnswers.filter((a) => a.status === 'correct').length;
      const pct =
        finalAnswers.length > 0
          ? Math.round((correctCount / finalAnswers.length) * 100)
          : 0;

      if (config.soundEnabled) {
        playCompleteSound(pct >= 75);
      }

      if (finalAnswers.length > 0) {
        const saved: SavedSession = {
          id: `sess-${Date.now()}`,
          dateIso: new Date().toISOString(),
          classLabel: formatClassBand(config.classBand),
          subjectLabel: config.subject === 'All' ? 'All Subjects' : config.subject,
          difficultyLabel: config.difficulty,
          correct: correctCount,
          total: finalAnswers.length,
          percentage: pct,
          durationSeconds: duration,
          bestStreak,
        };
        setHistory(saveSession(saved));
      }
    },
    [bestStreak, config.classBand, config.difficulty, config.soundEnabled, config.subject]
  );

  const commitAnswer = useCallback(
    (selectedIndex: number | null, status: AnswerRecord['status']) => {
      if (currentAnswer !== null) return;
      const q = questions[currentIndex];
      if (!q) return;

      const timeSpent = Math.max(
        0,
        Math.round((Date.now() - questionStartRef.current) / 1000)
      );

      const record: AnswerRecord = {
        question: q,
        selectedIndex,
        status,
        timeSpentSeconds: timeSpent,
      };

      setCurrentAnswer(record);
      setAnswers((prev) => [...prev, record]);

      if (status === 'correct') {
        setScore((s) => s + 1);
        setStreak((prev) => {
          const next = prev + 1;
          setBestStreak((b) => Math.max(b, next));
          return next;
        });
        if (config.soundEnabled) playCorrectSound();
      } else {
        setStreak(0);
        if (config.soundEnabled) playWrongSound();
      }
    },
    [config.soundEnabled, currentAnswer, currentIndex, questions]
  );

  const handleSelectOption = useCallback(
    (index: number) => {
      if (currentAnswer !== null) return;
      const q = questions[currentIndex];
      if (!q) return;
      commitAnswer(index, index === q.correctIndex ? 'correct' : 'wrong');
    },
    [commitAnswer, currentAnswer, currentIndex, questions]
  );

  const handleSkip = useCallback(() => {
    commitAnswer(null, 'skipped');
  }, [commitAnswer]);

  const handleNext = useCallback(() => {
    if (currentIndex + 1 >= questions.length) {
      finishQuiz(answers);
      return;
    }

    const nextIdx = currentIndex + 1;
    setCurrentIndex(nextIdx);
    setCurrentAnswer(null);
    questionStartRef.current = Date.now();

    const perQ = getPerQuestionSeconds(config.timerMode);
    if (perQ !== null) {
      setTimerSeconds(perQ);
      setTimerTotalSeconds(perQ);
    }
  }, [answers, config.timerMode, currentIndex, finishQuiz, questions.length]);

  const handleRetryMissed = useCallback(() => {
    const missedQuestions = answers
      .filter((a) => a.status !== 'correct')
      .map((a) => a.question);
    if (missedQuestions.length === 0) return;
    startSessionWithQuestions(missedQuestions, config);
  }, [answers, config, startSessionWithQuestions]);

  const handlePlayAgain = useCallback(() => {
    handleStartQuiz();
  }, [handleStartQuiz]);

  const handleBackToSetup = useCallback(() => {
    setScreen('setup');
    setCurrentAnswer(null);
  }, []);

  const handleClearHistory = useCallback(() => {
    clearSavedSessions();
    setHistory([]);
  }, []);

  // Countdown timer effect
  useEffect(() => {
    if (screen !== 'quiz' || config.timerMode === 'none') return;

    const isPerQuestion = getPerQuestionSeconds(config.timerMode) !== null;
    if (isPerQuestion && currentAnswer !== null) return;

    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        const next = prev - 1;
        if (config.soundEnabled && next <= 5 && next > 0) {
          playTickWarningSound();
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, [screen, config.timerMode, config.soundEnabled, currentAnswer, currentIndex]);

  // Handle timer reaching 0
  useEffect(() => {
    if (screen !== 'quiz' || config.timerMode === 'none' || timerSeconds > 0) {
      return;
    }

    const isPerQuestion = getPerQuestionSeconds(config.timerMode) !== null;
    if (isPerQuestion) {
      if (currentAnswer === null) {
        commitAnswer(null, 'timeout');
      }
    } else if (config.timerMode === 'quiz_total') {
      const remaining: AnswerRecord[] = [];
      for (let i = currentIndex; i < questions.length; i++) {
        if (i === currentIndex && currentAnswer !== null) continue;
        remaining.push({
          question: questions[i],
          selectedIndex: null,
          status: 'timeout',
          timeSpentSeconds: 0,
        });
      }
      finishQuiz([...answers, ...remaining]);
    }
  }, [
    answers,
    commitAnswer,
    config.timerMode,
    currentAnswer,
    currentIndex,
    finishQuiz,
    questions,
    screen,
    timerSeconds,
  ]);

  // Keyboard shortcuts during quiz
  useEffect(() => {
    if (screen !== 'quiz') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) {
        return;
      }

      if (currentAnswer === null) {
        const keyMap: Record<string, number> = {
          '1': 0,
          a: 0,
          A: 0,
          '2': 1,
          b: 1,
          B: 1,
          '3': 2,
          c: 2,
          C: 2,
          '4': 3,
          d: 3,
          D: 3,
        };
        if (e.key in keyMap) {
          e.preventDefault();
          handleSelectOption(keyMap[e.key]);
        }
      } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentAnswer, handleNext, handleSelectOption, screen]);

  const timerRatio =
    timerTotalSeconds > 0 ? timerSeconds / timerTotalSeconds : 1;
  const activeQuestion = questions[currentIndex];
  const classLabel = formatClassBand(config.classBand);
  const subjectLabel = config.subject === 'All' ? 'All Subjects' : config.subject;

  return (
    <div className="flex min-h-screen flex-col items-center justify-between px-4 py-4 sm:py-6">
      <div className="mx-auto flex w-full max-w-[820px] flex-col gap-3.5">
        <Header
          showQuizControls={screen === 'quiz'}
          showBackToSetup={screen !== 'setup'}
          showTimer={screen === 'quiz' && config.timerMode !== 'none'}
          timerSeconds={timerSeconds}
          timerRatio={timerRatio}
          score={score}
          onBackToSetup={handleBackToSetup}
        />

        {screen === 'setup' && (
          <SetupScreen
            config={config}
            availableTopics={availableTopics}
            availableCount={availableCount}
            hasProceduralMath={hasProceduralMath}
            validationError={validationError}
            history={history}
            onChange={handleConfigChange}
            onSelectAllTopics={handleSelectAllTopics}
            onClearTopics={handleClearTopics}
            onToggleTopic={handleToggleTopic}
            onStart={handleStartQuiz}
            onClearHistory={handleClearHistory}
          />
        )}

        {screen === 'quiz' && activeQuestion && (
          <QuizScreen
            question={activeQuestion}
            questionIndex={currentIndex}
            totalQuestions={questions.length}
            currentAnswer={currentAnswer}
            streak={streak}
            showTimerBar={config.timerMode !== 'none'}
            timerRatio={timerRatio}
            showExplanations={config.showExplanations}
            isLastQuestion={currentIndex + 1 === questions.length}
            onSelectOption={handleSelectOption}
            onSkip={handleSkip}
            onNext={handleNext}
          />
        )}

        {screen === 'summary' && (
          <SummaryScreen
            answers={answers}
            totalTimeSeconds={elapsedQuizSeconds}
            bestStreak={bestStreak}
            classLabel={classLabel}
            subjectLabel={subjectLabel}
            onRetryMissed={handleRetryMissed}
            onPlayAgain={handlePlayAgain}
            onBackToSetup={handleBackToSetup}
          />
        )}
      </div>

      <Footer />
    </div>
  );
}
