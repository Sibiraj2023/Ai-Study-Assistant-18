import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { BookOpen, Download, Loader2 } from 'lucide-react';
import type { StudyHistoryItem, StudyNotes } from '../types';
import { postJsonWithTimeout } from '../utils/api';
import { formatNotesForCopy } from '../utils/clipboard';
import { CopyButton } from './CopyButton';
import { ErrorBanner } from './ErrorBanner';

interface NotesGeneratorProps {
  initialTopic?: string;
  onConsumeInitialTopic?: () => void;
  onSaveHistory: (item: Omit<StudyHistoryItem, 'id' | 'createdAt'>) => void;
}

export function NotesGenerator({
  initialTopic,
  onConsumeInitialTopic,
  onSaveHistory,
}: NotesGeneratorProps) {
  const [topic, setTopic] = useState('');
  const [material, setMaterial] = useState('');
  const [mode, setMode] = useState<'short' | 'detailed'>('short');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notes, setNotes] = useState<StudyNotes | null>(null);

  useEffect(() => {
    if (initialTopic && initialTopic.trim()) {
      setTopic(initialTopic);
      onConsumeInitialTopic?.();
    }
  }, [initialTopic, onConsumeInitialTopic]);

  const generateNotes = async () => {
    if (!topic.trim() && !material.trim()) {
      setError('Please enter a topic or paste study material first.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const generated = await postJsonWithTimeout<StudyNotes>('/api/notes', {
        topic: topic.trim(),
        mode,
        material: material.trim(),
      });
      setNotes(generated);

      onSaveHistory({
        type: 'notes',
        title: generated.title || topic.trim() || 'Study Notes',
        subtitle: `${mode === 'detailed' ? 'Detailed Exam Notes' : 'Short Revision Notes'} · ${
          generated.sections.length
        } sections`,
        copyText: formatNotesForCopy(generated),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate notes.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void generateNotes();
  };

  const handleDownload = () => {
    if (!notes) return;
    const text = formatNotesForCopy(notes);
    const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = (notes.title || 'study-notes').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.href = url;
    link.download = `${safeName}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="font-display text-xl font-bold text-slate-900">
          Short &amp; Detailed Notes Generator
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Generate concise quick-revision bullets or comprehensive college exam notes.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-7">
              <label htmlFor="notes-topic-input" className="block text-xs font-medium text-slate-700 mb-1.5">
                Study Topic
              </label>
              <input
                id="notes-topic-input"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Operating System Deadlocks, Cell Cycle, World War II"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div className="md:col-span-5">
              <span className="block text-xs font-medium text-slate-700 mb-1.5">Notes Length</span>
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 h-11">
                <button
                  type="button"
                  onClick={() => setMode('short')}
                  className={`rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    mode === 'short'
                      ? 'bg-white text-sky-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Short Notes
                </button>
                <button
                  type="button"
                  onClick={() => setMode('detailed')}
                  className={`rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    mode === 'detailed'
                      ? 'bg-white text-sky-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Detailed Notes
                </button>
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="notes-material-input" className="block text-xs font-medium text-slate-700 mb-1.5">
              Optional: Paste Lecture Notes or Textbook Excerpt to Turn Into Structured Notes
            </label>
            <textarea
              id="notes-material-input"
              rows={4}
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder="Leave blank to generate notes directly from the topic above, or paste your class notes here..."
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
                  <span>Generating Notes...</span>
                </>
              ) : (
                <>
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  <span>Generate {mode === 'detailed' ? 'Detailed' : 'Short'} Notes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {error && (
        <ErrorBanner
          message={error}
          onRetry={() => void generateNotes()}
          onDismiss={() => setError('')}
        />
      )}

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-sky-600" aria-hidden="true" />
          <p className="mt-3 font-display text-sm font-semibold text-slate-900">
            Organizing your {mode === 'detailed' ? 'detailed exam' : 'short revision'} notes...
          </p>
        </div>
      )}

      {!loading && notes && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-medium text-sky-700">
                {notes.mode === 'detailed' ? 'Detailed Exam Notes' : 'Short Revision Notes'} ·{' '}
                {notes.sections.length} Sections
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">{notes.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{notes.overview}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <CopyButton text={formatNotesForCopy(notes)} label="Copy Notes" />
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:text-sky-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download .md</span>
              </button>
            </div>
          </div>

          <div className="space-y-6">
            {notes.sections.map((section, idx) => (
              <section key={idx} className="space-y-2.5">
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {String(idx + 1).padStart(2, '0')}. {section.heading}
                </h3>
                <ul className="space-y-2 pl-5 list-disc text-sm leading-relaxed text-slate-700">
                  {section.points.map((pt, pIdx) => (
                    <li key={pIdx}>{pt}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          {notes.keyTerms.length > 0 && (
            <section className="border-t border-slate-200 pt-5">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Key Definitions
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                {notes.keyTerms.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <p className="font-display text-xs font-semibold text-sky-800">{item.term}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">{item.definition}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {notes.memoryTip && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-sm text-slate-700">
              <span className="font-semibold text-sky-900">Memory Tip: </span>
              {notes.memoryTip}
            </div>
          )}
        </article>
      )}
    </div>
  );
}
