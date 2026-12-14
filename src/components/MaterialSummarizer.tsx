import { useState } from 'react';
import type { FormEvent } from 'react';
import { FileText, Loader2 } from 'lucide-react';
import type { MaterialSummary, StudyHistoryItem } from '../types';
import { postJsonWithTimeout } from '../utils/api';
import { formatSummaryForCopy } from '../utils/clipboard';
import { CopyButton } from './CopyButton';
import { ErrorBanner } from './ErrorBanner';

interface MaterialSummarizerProps {
  onSaveHistory: (item: Omit<StudyHistoryItem, 'id' | 'createdAt'>) => void;
}

const SAMPLE_MATERIAL = `Photosynthesis is the biochemical process used by plants, algae, and certain bacteria to convert light energy into chemical energy stored in glucose. It occurs primarily inside chloroplasts using chlorophyll pigments, which absorb blue and red wavelengths of light while reflecting green.

The process is divided into two main stages. First, the light-dependent reactions take place in the thylakoid membranes. Light splits water molecules into oxygen gas, protons, and electrons, generating energy-carrier molecules ATP and NADPH. Second, the Calvin cycle (light-independent reactions) happens in the stroma, where ATP and NADPH power the conversion of carbon dioxide from the atmosphere into three-carbon sugars that eventually form glucose. Understanding both stages explains how plants supply oxygen to Earth's atmosphere and form the base of most food webs.`;

export function MaterialSummarizer({ onSaveHistory }: MaterialSummarizerProps) {
  const [material, setMaterial] = useState('');
  const [format, setFormat] = useState<'bullets' | 'paragraph' | 'concepts'>('bullets');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState<MaterialSummary | null>(null);

  const wordCount = material.trim() ? material.trim().split(/\s+/).filter(Boolean).length : 0;

  const summarizeText = async (targetText?: string) => {
    const content = (targetText ?? material).trim();
    if (content.length < 20) {
      setError('Please paste at least 20 characters of study material to summarize.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await postJsonWithTimeout<MaterialSummary>('/api/summarize', {
        material: content,
        format,
      });
      setSummary(result);

      onSaveHistory({
        type: 'summarize',
        title: result.title || 'Material Summary',
        subtitle: `Condensed ${result.originalWordCount} words to ${result.summaryWordCount} words`,
        copyText: formatSummaryForCopy(result),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to summarize study material.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void summarizeText();
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              Study Material Summarizer
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Paste textbook chapters, articles, or lecture transcripts to extract key ideas.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setMaterial(SAMPLE_MATERIAL);
              setError('');
            }}
            className="self-start rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-100 transition-colors whitespace-nowrap"
          >
            Load Sample Passage
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="summarize-input" className="text-xs font-medium text-slate-700">
                Pasted Study Material
              </label>
              <span className="text-xs text-slate-500 tabular-nums">{wordCount} words</span>
            </div>
            <textarea
              id="summarize-input"
              rows={7}
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder="Paste your lecture notes, article text, or textbook excerpt here..."
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1 self-start">
              {(
                [
                  { id: 'bullets', label: 'Bullet Takeaways' },
                  { id: 'paragraph', label: 'Executive Summary' },
                  { id: 'concepts', label: 'Core Concepts' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFormat(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    format === opt.id
                      ? 'bg-white text-sky-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading || material.trim().length < 20}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Summarizing...</span>
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>Summarize Material</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {error && (
        <ErrorBanner
          message={error}
          onRetry={() => void summarizeText()}
          onDismiss={() => setError('')}
        />
      )}

      {loading && (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-sky-600" aria-hidden="true" />
          <p className="mt-3 font-display text-sm font-semibold text-slate-900">
            Distilling your study material...
          </p>
        </div>
      )}

      {!loading && summary && (
        <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-medium text-sky-700 tabular-nums">
                Summary · {summary.originalWordCount} words reduced to {summary.summaryWordCount}{' '}
                words
              </p>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
                {summary.title}
              </h2>
            </div>
            <CopyButton text={formatSummaryForCopy(summary)} label="Copy Summary" />
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">Overview</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-700">
              {summary.summaryParagraph}
            </p>
          </div>

          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">Key Takeaways</h3>
            <ul className="mt-2.5 space-y-2 list-disc pl-5 text-sm leading-relaxed text-slate-700">
              {summary.keyTakeaways.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>

          {summary.importantTerms.length > 0 && (
            <div className="border-t border-slate-200 pt-5">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Important Terms
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                {summary.importantTerms.map((term, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                  >
                    <p className="font-display text-xs font-semibold text-sky-800">{term.term}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">{term.meaning}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>
      )}
    </div>
  );
}
