import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { GeneratedQuiz, StudyHistoryItem } from '../types';
import { postJsonWithTimeout } from '../utils/api';
import { formatQuizForCopy } from '../utils/clipboard';
import { CopyButton } from './CopyButton';
import { ErrorBanner } from './ErrorBanner';

interface PracticeQuizProps {
  initialTopic?: string;
  onConsumeInitialTopic?: () => void;
  onSaveHistory: (item: Omit<StudyHistoryItem, 'id' | 'createdAt'>) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function PracticeQuiz({
  initialTopic,
  onConsumeInitialTopic,
  onSaveHistory,
}: PracticeQuizProps) {
  const [topic, setTopic] = useState('');
  const [material, setMaterial] = useState('');
  const [count, setCount] = useState<number>(5);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [quiz, setQuiz] = useState<GeneratedQuiz | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialTopic && initialTopic.trim()) {
      setTopic(initialTopic);
      onConsumeInitialTopic?.();
    }
  }, [initialTopic, onConsumeInitialTopic]);

  const generateQuiz = async () => {
    if (!topic.trim() && !material.trim()) {
      setError('Please enter a topic or paste study material to create a quiz.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const generated = await postJsonWithTimeout<GeneratedQuiz>('/api/quiz', {
        topic: topic.trim(),
        material: material.trim(),
        count,
        difficulty,
      });
      if (!generated.questions || generated.questions.length === 0) {
        throw new Error('No quiz questions were returned. Please try again.');
      }

      setQuiz(generated);
      setCurrentIdx(0);
      setAnswers({});
      setSubmitted(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate quiz.');
    } finally {
      setLoading(false);
    }
  };

  const handleSetupSubmit = (e: FormEvent) => {
    e.preventDefault();
    void generateQuiz();
  };

  const handleSelectOption = (questionId: number, optionIndex: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmitQuiz = () => {
    if (!quiz) return;
    setSubmitted(true);

    const correctCount = quiz.questions.reduce(
      (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const scorePercent = Math.round((correctCount / quiz.questions.length) * 100);

    onSaveHistory({
      type: 'quiz',
      title: quiz.quizTitle,
      subtitle: `${correctCount}/${quiz.questions.length} correct · ${quiz.difficulty} difficulty`,
      scorePercent,
      copyText: formatQuizForCopy(quiz, answers),
    });
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIdx(0);
    setSubmitted(false);
  };

  const handleNewQuiz = () => {
    setQuiz(null);
    setAnswers({});
    setCurrentIdx(0);
    setSubmitted(false);
    setError('');
  };

  // 1. Quiz Generator Setup State
  if (!quiz) {
    return (
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h1 className="font-display text-xl font-bold text-slate-900">
            Multiple-Choice Practice Quiz
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Test your understanding with custom multiple-choice questions and instant explanations.
          </p>

          <form onSubmit={handleSetupSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="quiz-topic-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                Quiz Topic
              </label>
              <input
                id="quiz-topic-input"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Microeconomics Elasticity, DNA Replication, Data Structures"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="block text-xs font-medium text-slate-700 mb-1.5">
                  Number of Questions
                </span>
                <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1 h-11">
                  {[3, 5, 8, 10].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setCount(num)}
                      className={`rounded-lg text-xs font-medium tabular-nums transition-colors ${
                        count === num
                          ? 'bg-white text-sky-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-700 mb-1.5">Difficulty</span>
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 h-11">
                  {(['easy', 'medium', 'hard'] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setDifficulty(level)}
                      className={`rounded-lg text-xs font-medium capitalize transition-colors ${
                        difficulty === level
                          ? 'bg-white text-sky-700 shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="quiz-material-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                Optional: Paste Study Material to Base Questions On
              </label>
              <textarea
                id="quiz-material-input"
                rows={4}
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="Paste your lecture notes or leave blank to generate questions from the topic above..."
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading || (!topic.trim() && !material.trim())}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors disabled:opacity-50 whitespace-nowrap"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Creating Quiz...</span>
                  </>
                ) : (
                  <>
                    <CheckSquare className="h-4 w-4" aria-hidden="true" />
                    <span>Generate {count}-Question Quiz</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {error && (
          <ErrorBanner
            message={error}
            onRetry={() => void generateQuiz()}
            onDismiss={() => setError('')}
          />
        )}

        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-sky-600" aria-hidden="true" />
            <p className="mt-3 font-display text-sm font-semibold text-slate-900">
              Writing your {count}-question {difficulty} quiz...
            </p>
          </div>
        )}
      </div>
    );
  }

  // 2. Results & Answer Review State
  if (submitted) {
    const total = quiz.questions.length;
    const correctCount = quiz.questions.reduce(
      (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
      0
    );
    const percentage = Math.round((correctCount / total) * 100);
    const passed = percentage >= 70;

    return (
      <div className="space-y-6">
        {/* Score Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold">
                {passed ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Strong Understanding</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-amber-700">
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Needs More Review</span>
                  </span>
                )}
                <span className="text-slate-300">·</span>
                <span className="capitalize text-slate-500">{quiz.difficulty} Difficulty</span>
              </div>

              <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
                {quiz.quizTitle}
              </h1>
              <p className="mt-1 text-sm text-slate-600 tabular-nums">
                You answered {correctCount} out of {total} questions correctly ({percentage}%).
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="rounded-xl border border-sky-200 bg-sky-50 px-5 py-3 text-center">
                <p className="text-xs font-medium text-sky-700">Final Score</p>
                <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
                  {percentage}%
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-5">
            <CopyButton
              text={formatQuizForCopy(quiz, answers)}
              label="Copy Quiz & Answers"
            />
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retake Quiz</span>
            </button>
            <button
              type="button"
              onClick={handleNewQuiz}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap"
            >
              <span>Create New Quiz</span>
            </button>
          </div>
        </section>

        {/* Detailed Question Review */}
        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Answer Breakdown &amp; Explanations
          </h2>
          {quiz.questions.map((q, idx) => {
            const userChoice = answers[q.id];
            const isCorrect = userChoice === q.correctIndex;

            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    <span className="text-sky-700 tabular-nums mr-1.5">Q{idx + 1}.</span>
                    {q.question}
                  </h3>
                  {isCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Correct</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 whitespace-nowrap shrink-0">
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Incorrect</span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const isRightOption = optIdx === q.correctIndex;
                    const isUserOption = optIdx === userChoice;

                    let cardStyle = 'border-slate-200 bg-slate-50/60 text-slate-700';
                    let statusTag = '';

                    if (isRightOption) {
                      cardStyle = 'border-emerald-300 bg-emerald-50 text-emerald-950 font-medium';
                      statusTag = 'Correct Answer';
                    } else if (isUserOption && !isRightOption) {
                      cardStyle = 'border-red-300 bg-red-50 text-red-950';
                      statusTag = 'Your Answer';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-sm ${cardStyle}`}
                      >
                        <span>
                          <span className="font-mono text-xs font-semibold mr-2">
                            {OPTION_LETTERS[optIdx]}.
                          </span>
                          {opt}
                        </span>
                        {statusTag && (
                          <span className="text-[11px] font-semibold whitespace-nowrap shrink-0">
                            {statusTag}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-sky-100 bg-sky-50/70 px-4 py-3 text-xs leading-relaxed text-slate-700">
                  <span className="font-semibold text-sky-900">Explanation: </span>
                  {q.explanation}
                </div>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  // 3. Active Quiz-Taking State
  const currentQuestion = quiz.questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = quiz.questions.length;
  const selectedOption = answers[currentQuestion.id];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-sky-700 capitalize">
              {quiz.difficulty} Quiz · {answeredCount} of {totalQuestions} answered
            </p>
            <h1 className="mt-1 font-display text-xl font-bold text-slate-900">{quiz.quizTitle}</h1>
          </div>
          <button
            type="button"
            onClick={handleNewQuiz}
            className="self-start rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap"
          >
            Exit Quiz
          </button>
        </div>

        {/* Question Stepper Pills (Interactive buttons) */}
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {quiz.questions.map((q, idx) => {
            const isCurrent = idx === currentIdx;
            const isAnswered = answers[q.id] !== undefined;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                aria-label={`Go to question ${idx + 1}`}
                className={`h-9 w-9 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                  isCurrent
                    ? 'bg-sky-600 text-white'
                    : isAnswered
                      ? 'bg-sky-50 text-sky-800 border border-sky-200'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Current Question */}
        <div className="mt-6">
          <p className="text-xs font-semibold text-slate-500 tabular-nums">
            Question {currentIdx + 1} of {totalQuestions}
          </p>
          <h2 className="mt-2 font-display text-lg font-semibold leading-snug text-slate-900">
            {currentQuestion.question}
          </h2>

          <div className="mt-5 space-y-2.5">
            {currentQuestion.options.map((opt, optIdx) => {
              const chosen = selectedOption === optIdx;
              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => handleSelectOption(currentQuestion.id, optIdx)}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors ${
                    chosen
                      ? 'border-sky-600 bg-sky-50/80 text-slate-900 font-medium'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-semibold ${
                      chosen
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {OPTION_LETTERS[optIdx]}
                  </span>
                  <span className="leading-relaxed">{opt}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
          <button
            type="button"
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            disabled={currentIdx === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-2">
            {currentIdx < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(totalQuestions - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700 whitespace-nowrap"
              >
                <span>Next Question</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700 whitespace-nowrap"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Finish &amp; Check Score</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
