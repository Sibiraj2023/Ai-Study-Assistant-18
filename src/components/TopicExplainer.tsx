import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertTriangle, CheckCircle2, CheckSquare, Lightbulb, Loader2 } from 'lucide-react';
import type { AppView, StudyHistoryItem, TopicExplanation } from '../types';
import { postJsonWithTimeout } from '../utils/api';
import { formatExplanationForCopy } from '../utils/clipboard';
import { CopyButton } from './CopyButton';
import { ErrorBanner } from './ErrorBanner';

interface TopicExplainerProps {
  initialTopic?: string;
  onConsumeInitialTopic?: () => void;
  onSaveHistory: (item: Omit<StudyHistoryItem, 'id' | 'createdAt'>) => void;
  onStartQuizForTopic: (view: AppView, topic: string) => void;
}

const SAMPLE_TOPICS = [
  'Photosynthesis',
  'Bayes’ Theorem',
  'TCP/IP Networking',
  'Keynesian Economics',
];

export function TopicExplainer({
  initialTopic,
  onConsumeInitialTopic,
  onSaveHistory,
  onStartQuizForTopic,
}: TopicExplainerProps) {
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState<'beginner' | 'college' | 'exam'>('beginner');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<TopicExplanation | null>(null);

  const fetchExplanation = async (targetTopic: string, targetLevel: 'beginner' | 'college' | 'exam') => {
    const cleaned = targetTopic.trim();
    if (!cleaned) {
      setError('Please enter a topic to explain.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const explanation = await postJsonWithTimeout<TopicExplanation>('/api/explain', {
        topic: cleaned,
        level: targetLevel,
      });
      setResult(explanation);

      onSaveHistory({
        type: 'explain',
        title: explanation.title || cleaned,
        subtitle: explanation.oneSentenceSummary,
        copyText: formatExplanationForCopy(explanation),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate explanation.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialTopic && initialTopic.trim()) {
      setTopic(initialTopic);
      onConsumeInitialTopic?.();
      void fetchExplanation(initialTopic, level);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTopic]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void fetchExplanation(topic, level);
  };

  return (
    <div className="space-y-6">
      {/* Input Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-xl font-bold text-slate-900">
            Simple-Language Topic Explainer
          </h1>
          <p className="text-sm text-slate-600">
            Enter any difficult concept and choose your explanation depth.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="explain-topic-input" className="sr-only">
              Topic to explain
            </label>
            <input
              id="explain-topic-input"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Quantum Entanglement, Neural Networks, Cellular Respiration..."
              className="h-11 flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !topic.trim()}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Explaining...</span>
                </>
              ) : (
                <>
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  <span>Explain Topic</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Segmented Depth Control */}
            <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1 self-start">
              {(
                [
                  { id: 'beginner', label: 'Beginner Friendly' },
                  { id: 'college', label: 'College Intro' },
                  { id: 'exam', label: 'Exam Revision' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLevel(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    level === opt.id
                      ? 'bg-white text-sky-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Quick Sample Buttons */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>Try:</span>
              {SAMPLE_TOPICS.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setTopic(sample);
                    void fetchExplanation(sample, level);
                  }}
                  className="text-sky-700 hover:underline underline-offset-2 whitespace-nowrap"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        </form>
      </section>

      {error && (
        <ErrorBanner
          message={error}
          onRetry={() => void fetchExplanation(topic, level)}
          onDismiss={() => setError('')}
        />
      )}

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-sky-600" aria-hidden="true" />
          <p className="mt-3 font-display text-sm font-semibold text-slate-900">
            Breaking down “{topic}” into simple language...
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Crafting an everyday analogy, key takeaways, and common exam pitfalls.
          </p>
        </div>
      )}

      {!loading && result && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-medium text-sky-700">
                Simple Explanation ·{' '}
                {level === 'beginner'
                  ? 'Beginner Friendly'
                  : level === 'college'
                    ? 'College Intro'
                    : 'Exam Revision'}
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
                {result.title}
              </h2>
              <p className="mt-2 text-base font-medium text-slate-700">
                {result.oneSentenceSummary}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <CopyButton text={formatExplanationForCopy(result)} label="Copy Explanation" />
              <button
                type="button"
                onClick={() => onStartQuizForTopic('quiz', result.title || topic)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 border border-sky-200 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100 transition-colors whitespace-nowrap shrink-0"
              >
                <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Quiz Me</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Plain-Language Breakdown
            </h3>
            <div className="space-y-3 text-[15px] leading-relaxed text-slate-700 whitespace-pre-line">
              {result.simpleExplanation}
            </div>
          </div>

          <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-5">
            <h3 className="font-display text-sm font-semibold text-sky-900">
              Real-World Analogy
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
              {result.realWorldAnalogy}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5">
              <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <span>Key Takeaways</span>
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 list-disc pl-5">
                {result.keyPoints.map((point, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5">
              <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                <AlertTriangle className="h-4 w-4 text-amber-600" aria-hidden="true" />
                <span>Common Mistakes to Avoid</span>
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-700 list-disc pl-5">
                {result.commonMistakes.map((mistake, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {mistake}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4">
            <p className="text-sm text-slate-700">
              <span className="font-semibold text-slate-900">Quick Recap: </span>
              {result.quickRecap}
            </p>
          </div>
        </article>
      )}
    </div>
  );
}
