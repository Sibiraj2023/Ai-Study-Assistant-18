import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  Clock,
  FileText,
  Lightbulb,
  MessageSquare,
  Trash2,
} from 'lucide-react';
import type { AppView, StudyHistoryItem } from '../types';
import { CopyButton } from './CopyButton';

interface DashboardHomeProps {
  history: StudyHistoryItem[];
  onClearHistory: () => void;
  onNavigate: (view: AppView, initialTopic?: string) => void;
}

export function DashboardHome({ history, onClearHistory, onNavigate }: DashboardHomeProps) {
  const [topicInput, setTopicInput] = useState('');
  const [selectedItem, setSelectedItem] = useState<StudyHistoryItem | null>(null);

  const notesAndSummariesCount = history.filter(
    (item) => item.type === 'notes' || item.type === 'summarize' || item.type === 'explain'
  ).length;
  const quizzes = history.filter((item) => item.type === 'quiz' && typeof item.scorePercent === 'number');
  const avgScore =
    quizzes.length > 0
      ? Math.round(quizzes.reduce((sum, q) => sum + (q.scorePercent || 0), 0) / quizzes.length)
      : null;

  const handleQuickAction = (e: FormEvent, target: AppView) => {
    e.preventDefault();
    onNavigate(target, topicInput.trim());
  };

  const typeLabelMap: Record<StudyHistoryItem['type'], string> = {
    explain: 'Explanation',
    notes: 'Study Notes',
    summarize: 'Summary',
    quiz: 'Practice Quiz',
  };

  return (
    <div className="space-y-8">
      {/* Welcome & Quick Topic Launcher */}
      <section className="rounded-2xl border border-sky-200 bg-gradient-to-br from-sky-50/90 via-white to-white p-6 sm:p-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Student Study Dashboard
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Enter a college topic below to jump straight into an explanation, revision notes, or a
            practice quiz.
          </p>
        </div>

        <form
          onSubmit={(e) => handleQuickAction(e, 'explain')}
          className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center"
        >
          <label htmlFor="dashboard-topic-input" className="sr-only">
            Enter a study topic
          </label>
          <input
            id="dashboard-topic-input"
            type="text"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            placeholder="What are you studying today? (e.g., Supply & Demand, Photosynthesis, SQL Joins)"
            className="h-12 flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
          />
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="submit"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-sky-600 px-4 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap"
            >
              <Lightbulb className="h-4 w-4" aria-hidden="true" />
              <span>Explain Topic</span>
            </button>
            <button
              type="button"
              onClick={(e) => handleQuickAction(e, 'notes')}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors whitespace-nowrap"
            >
              <BookOpen className="h-4 w-4 text-sky-600" aria-hidden="true" />
              <span>Make Notes</span>
            </button>
            <button
              type="button"
              onClick={(e) => handleQuickAction(e, 'quiz')}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors whitespace-nowrap"
            >
              <CheckSquare className="h-4 w-4 text-sky-600" aria-hidden="true" />
              <span>Practice Quiz</span>
            </button>
          </div>
        </form>
      </section>

      {/* Real Session Metrics Strip */}
      <section aria-label="Study session overview" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Saved Study Sessions</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {history.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Stored locally in your browser</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Notes, Summaries &amp; Guides</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {notesAndSummariesCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Ready to revisit and copy</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Average Quiz Score</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {avgScore !== null ? `${avgScore}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {quizzes.length > 0
              ? `Across ${quizzes.length} completed ${quizzes.length === 1 ? 'quiz' : 'quizzes'}`
              : 'Complete a quiz to track your score'}
          </p>
        </div>
      </section>

      {/* Study Tools Grid */}
      <section>
        <h2 className="font-display text-lg font-semibold text-slate-900">Study Tools</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <button
            type="button"
            onClick={() => onNavigate('chat')}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-sky-300 hover:bg-sky-50/30 transition-colors"
          >
            <div>
              <MessageSquare className="h-5 w-5 text-sky-600" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-900 group-hover:text-sky-700">
                AI Chat Assistant
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Chat with your AI tutor, ask follow-ups, and clarify homework doubts step by step.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-700">
              <span>Start Chat</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('explain')}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-sky-300 hover:bg-sky-50/30 transition-colors"
          >
            <div>
              <Lightbulb className="h-5 w-5 text-sky-600" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-900 group-hover:text-sky-700">
                Topic Explainer
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Get plain-language explanations with analogies, key takeaways, and common mistakes.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-700">
              <span>Explain a Concept</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('notes')}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-sky-300 hover:bg-sky-50/30 transition-colors"
          >
            <div>
              <BookOpen className="h-5 w-5 text-sky-600" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-900 group-hover:text-sky-700">
                Notes Generator
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Create short revision sheets or detailed exam notes with key definitions.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-700">
              <span>Generate Notes</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('summarize')}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-sky-300 hover:bg-sky-50/30 transition-colors"
          >
            <div>
              <FileText className="h-5 w-5 text-sky-600" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-900 group-hover:text-sky-700">
                Study Material Summarizer
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Paste long readings or notes and get clear bullet points and essential terms.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-700">
              <span>Summarize Text</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-sky-300 hover:bg-sky-50/30 transition-colors"
          >
            <div>
              <CheckSquare className="h-5 w-5 text-sky-600" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-semibold text-slate-900 group-hover:text-sky-700">
                Practice Quizzer
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Generate multiple-choice questions, test your recall, and view instant results.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-sky-700">
              <span>Start a Quiz</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>

      {/* Recent Study History */}
      <section className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-sky-600" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Recent Study History
            </h2>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedItem(null);
                onClearHistory();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-red-700 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm font-medium text-slate-700">No study sessions saved yet</p>
            <p className="mt-1 text-xs text-slate-500">
              When you explain a topic, generate notes, summarize material, or finish a quiz, it
              will appear here so you can copy it anytime.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {history.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              return (
                <div key={item.id} className="px-5 py-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-medium text-sky-700">{typeLabelMap[item.type]}</span>
                        <span aria-hidden="true">·</span>
                        <span>{new Date(item.createdAt).toLocaleString()}</span>
                        {typeof item.scorePercent === 'number' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-slate-800 tabular-nums">
                              Score: {item.scorePercent}%
                            </span>
                          </>
                        )}
                      </div>
                      <h3 className="mt-1 truncate font-display text-sm font-semibold text-slate-900">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-slate-600">{item.subtitle}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedItem(isSelected ? null : item)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                      >
                        {isSelected ? 'Hide Preview' : 'View'}
                      </button>
                      <CopyButton text={item.copyText} label="Copy" variant="subtle" />
                    </div>
                  </div>
                  {isSelected && (
                    <pre className="mt-4 max-h-72 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 font-sans text-xs leading-relaxed text-slate-700">
                      {item.copyText}
                    </pre>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
