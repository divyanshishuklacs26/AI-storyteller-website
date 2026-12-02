import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  RotateCcw,
  Award,
  BookOpen,
  ListChecks,
  LayoutList,
  Loader2,
} from 'lucide-react';
import type { QuizDifficulty, StoryQuiz } from '../types/story';

interface StoryQuizStudioProps {
  quiz: StoryQuiz;
  difficulty: QuizDifficulty;
  questionCount: number;
  onChangeDifficulty: (d: QuizDifficulty) => void;
  onChangeQuestionCount: (n: number) => void;
  onRegenerate: (nextDifficulty?: QuizDifficulty, nextCount?: number) => void;
  isRegenerating: boolean;
}

export const StoryQuizStudio: React.FC<StoryQuizStudioProps> = ({
  quiz,
  difficulty,
  questionCount,
  onChangeDifficulty,
  onChangeQuestionCount,
  onRegenerate,
  isRegenerating,
}) => {
  const [viewMode, setViewMode] = useState<'guided' | 'all'>('guided');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setCurrentIdx(0);
    setAnswers({});
  }, [quiz]);

  const totalQuestions = quiz.questions.length;
  const answeredCount = useMemo(
    () => quiz.questions.filter((q) => typeof answers[q.id] === 'number').length,
    [quiz.questions, answers]
  );
  const correctCount = useMemo(
    () =>
      quiz.questions.filter((q) => answers[q.id] === q.correctIndex).length,
    [quiz.questions, answers]
  );

  const allAnswered = totalQuestions > 0 && answeredCount === totalQuestions;
  const accuracyPct =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const currentQuestion = quiz.questions[currentIdx] ?? quiz.questions[0];

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setAnswers((prev) => {
      if (typeof prev[questionId] === 'number') return prev;
      return { ...prev, [questionId]: optionIdx };
    });
  };

  const handleResetAttempt = () => {
    setAnswers({});
    setCurrentIdx(0);
  };

  const renderQuestionCard = (
    q: StoryQuiz['questions'][number],
    idx: number
  ) => {
    const picked = answers[q.id];
    const hasAnswered = typeof picked === 'number';
    const isCorrect = hasAnswered && picked === q.correctIndex;

    return (
      <div
        key={q.id}
        className="rounded-2xl border border-[#322B52] bg-[#1D1930] p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A9A0C6]">
          <div className="flex items-center gap-2">
            <span className="font-mono font-semibold text-pink-300 tabular-nums">
              Question {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
            </span>
            <span aria-hidden="true">·</span>
            <span>{q.conceptTag}</span>
            <span aria-hidden="true">·</span>
            <span>
              {q.type === 'true_false' ? 'True / False' : 'Multiple Choice'}
            </span>
          </div>

          {hasAnswered && (
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                isCorrect ? 'text-emerald-300' : 'text-rose-300'
              }`}
            >
              {isCorrect ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <XCircle className="h-3.5 w-3.5" />
              )}
              <span>{isCorrect ? 'Correct' : 'Not quite'}</span>
            </span>
          )}
        </div>

        <h4
          className="mt-3 font-display text-lg font-semibold leading-snug text-[#FAF7FF] sm:text-xl"
          style={{ textWrap: 'balance' }}
        >
          {q.question}
        </h4>

        <div
          className={`mt-5 grid gap-3 ${
            q.type === 'true_false'
              ? 'grid-cols-1 sm:grid-cols-2'
              : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {q.options.map((opt, optIdx) => {
            const isPickedOption = picked === optIdx;
            const isRightOption = q.correctIndex === optIdx;
            const letter = String.fromCharCode(65 + optIdx);

            let btnStyle =
              'border-[#352E56] bg-[#141122] text-[#E6E0F7] hover:border-pink-400/60 hover:bg-[#231E3A]';
            if (hasAnswered) {
              if (isRightOption) {
                btnStyle =
                  'border-emerald-400/70 bg-emerald-950/50 text-emerald-100';
              } else if (isPickedOption && !isRightOption) {
                btnStyle = 'border-rose-400/70 bg-rose-950/50 text-rose-100';
              } else {
                btnStyle =
                  'border-[#292344] bg-[#131020] text-[#8E85AE] opacity-75';
              }
            }

            return (
              <button
                key={optIdx}
                type="button"
                disabled={hasAnswered}
                onClick={() => handleSelectOption(q.id, optIdx)}
                className={`flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 ${
                  hasAnswered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                } ${btnStyle}`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold tabular-nums ${
                    hasAnswered && isRightOption
                      ? 'bg-emerald-500/25 text-emerald-200'
                      : hasAnswered && isPickedOption
                        ? 'bg-rose-500/25 text-rose-200'
                        : 'bg-[#282242] text-violet-200'
                  }`}
                >
                  {letter}
                </span>
                <span className="flex-1 leading-relaxed">{opt}</span>
                {hasAnswered && isRightOption && (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                )}
                {hasAnswered && isPickedOption && !isRightOption && (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                )}
              </button>
            );
          })}
        </div>

        {hasAnswered && (
          <div className="mt-5 rounded-2xl border border-[#342D54] bg-[#141122] p-4 text-xs leading-relaxed text-[#D4CDE8]">
            <p className="font-semibold text-pink-200">
              {isCorrect ? 'Great recall!' : 'Here is why:'}
            </p>
            <p className="mt-1 text-sm text-[#EAE4FB]">{q.explanation}</p>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#A49BC4]">
              <BookOpen className="h-3.5 w-3.5 text-violet-300 shrink-0" />
              <span>Grounded in: {q.sourceAnchor}</span>
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <section id="quiz-studio" className="mx-auto max-w-7xl px-4 py-6 sm:px-8">
      <div className="rounded-3xl border border-[#322B52] bg-gradient-to-br from-[#171426] via-[#1A162D] to-[#1D162B] p-6 shadow-xl shadow-black/25 sm:p-8">
        {/* Header & Quiz Controls */}
        <div className="flex flex-col gap-4 border-b border-[#2E274B] pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-pink-300">
              Story Comprehension Quiz
            </p>
            <h3 className="font-display text-2xl font-semibold text-[#FAF7FF]">
              {quiz.title}
            </h3>
            <p className="mt-1 text-sm text-[#B8B0D3]">{quiz.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Guided vs List view toggle */}
            <div className="flex items-center gap-1 rounded-xl border border-[#352E56] bg-[#120F1F] p-1">
              <button
                type="button"
                onClick={() => setViewMode('guided')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'guided'
                    ? 'bg-gradient-to-r from-violet-500 to-pink-500 text-white'
                    : 'text-[#B8B0D3] hover:text-white'
                }`}
              >
                <ListChecks className="h-3.5 w-3.5" />
                <span>Card Mode</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'all'
                    ? 'bg-gradient-to-r from-violet-500 to-pink-500 text-white'
                    : 'text-[#B8B0D3] hover:text-white'
                }`}
              >
                <LayoutList className="h-3.5 w-3.5" />
                <span>All Questions</span>
              </button>
            </div>

            <select
              aria-label="Quiz difficulty"
              value={difficulty}
              onChange={(e) => {
                const next = e.target.value as QuizDifficulty;
                onChangeDifficulty(next);
              }}
              className="rounded-xl border border-[#352E56] bg-[#120F1F] px-3 py-2 text-xs font-medium text-[#F3EEFF] focus:border-pink-400 focus:outline-none"
            >
              <option value="easy" className="bg-[#171426] text-[#F3EEFF]">
                Difficulty: Easy
              </option>
              <option value="medium" className="bg-[#171426] text-[#F3EEFF]">
                Difficulty: Medium
              </option>
              <option value="challenging" className="bg-[#171426] text-[#F3EEFF]">
                Difficulty: Challenging
              </option>
            </select>

            <select
              aria-label="Number of questions"
              value={questionCount}
              onChange={(e) => onChangeQuestionCount(Number(e.target.value))}
              className="rounded-xl border border-[#352E56] bg-[#120F1F] px-3 py-2 text-xs font-medium text-[#F3EEFF] focus:border-pink-400 focus:outline-none"
            >
              <option value={4} className="bg-[#171426] text-[#F3EEFF]">
                4 Questions
              </option>
              <option value={5} className="bg-[#171426] text-[#F3EEFF]">
                5 Questions
              </option>
              <option value={6} className="bg-[#171426] text-[#F3EEFF]">
                6 Questions
              </option>
            </select>

            <button
              type="button"
              onClick={handleResetAttempt}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#352E56] bg-[#120F1F] px-3 py-2 text-xs font-medium text-[#EAE4FB] hover:bg-[#231E3A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>

            <button
              type="button"
              onClick={() => onRegenerate(difficulty, questionCount)}
              disabled={isRegenerating}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-violet-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm shadow-pink-500/20 hover:brightness-110 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isRegenerating ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>{isRegenerating ? 'Building Quiz...' : 'New Quiz'}</span>
            </button>
          </div>
        </div>

        {/* Progress & Real Score Strip */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-xs text-[#C7BFE0]">
            <span className="font-mono font-semibold text-[#FAF7FF] tabular-nums">
              Answered: {answeredCount} / {totalQuestions}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-emerald-300 tabular-nums">
              Score: {correctCount} / {totalQuestions}
            </span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">Level: {quiz.difficulty}</span>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-[#120F1F] sm:w-64">
            <div
              className="h-full rounded-full bg-gradient-to-r from-pink-400 via-violet-400 to-emerald-400 transition-all duration-300"
              style={{
                width: `${
                  totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0
                }%`,
              }}
            />
          </div>
        </div>

        {/* Quiz Questions Area */}
        <div className="mt-6">
          {viewMode === 'guided' && currentQuestion ? (
            <div className="space-y-4">
              {renderQuestionCard(currentQuestion, currentIdx)}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-1.5">
                  {quiz.questions.map((q, idx) => {
                    const picked = answers[q.id];
                    const isAnswered = typeof picked === 'number';
                    const isRight = isAnswered && picked === q.correctIndex;
                    const isActive = idx === currentIdx;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        aria-label={`Jump to question ${idx + 1}`}
                        onClick={() => setCurrentIdx(idx)}
                        className={`h-8 w-8 rounded-xl font-mono text-xs font-semibold tabular-nums transition-all cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-pink-500 to-violet-500 text-white shadow-sm'
                            : isAnswered
                              ? isRight
                                ? 'border border-emerald-400/50 bg-emerald-950/60 text-emerald-200'
                                : 'border border-rose-400/50 bg-rose-950/60 text-rose-200'
                              : 'border border-[#352E56] bg-[#141122] text-[#A9A0C6] hover:border-pink-400/50'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#352E56] bg-[#141122] px-3.5 py-2 text-xs font-semibold text-[#EAE4FB] hover:bg-[#231E3A] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    disabled={currentIdx >= totalQuestions - 1}
                    onClick={() =>
                      setCurrentIdx((i) => Math.min(totalQuestions - 1, i + 1))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#272142] px-4 py-2 text-xs font-semibold text-[#FAF7FF] hover:bg-[#322B54] disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Next Question</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {quiz.questions.map((q, idx) => renderQuestionCard(q, idx))}
            </div>
          )}
        </div>

        {/* Completion Summary Banner */}
        {allAnswered && (
          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-pink-400/35 bg-gradient-to-r from-[#231A38] via-[#281A33] to-[#1A2438] p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500/25 to-amber-400/25 text-amber-200 border border-amber-300/30">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-[#FAF7FF]">
                  {accuracyPct >= 80
                    ? 'Wonderful mastery of the story!'
                    : accuracyPct >= 50
                      ? 'Nice progress—almost every concept clicked!'
                      : 'Good warm-up! Review the explanations above and retry.'}
                </p>
                <p className="mt-0.5 text-xs text-[#D2CBE8] tabular-nums">
                  Final score: {correctCount} out of {totalQuestions} correct ({accuracyPct}%)
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResetAttempt}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#453C6E] bg-[#141122] px-4 py-2 text-xs font-semibold text-[#FAF7FF] hover:bg-[#231E3A] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Retake Quiz</span>
              </button>
              <button
                type="button"
                onClick={() => onRegenerate(difficulty, questionCount)}
                disabled={isRegenerating}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-violet-500 px-4 py-2 text-xs font-semibold text-white hover:brightness-110 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Fresh Questions</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
