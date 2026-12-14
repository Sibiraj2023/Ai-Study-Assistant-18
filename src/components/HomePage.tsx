import { useState } from 'react';
import type { FormEvent } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  FileText,
  GraduationCap,
  Lightbulb,
  Menu,
  MessageSquare,
  X,
} from 'lucide-react';
import type { AppView } from '../types';

interface HomePageProps {
  onNavigate: (view: AppView, initialTopic?: string) => void;
}

const HERO_IMAGE_PATH = '/src/assets/images/hero_study_workspace_1797237067911.jpg';

export function HomePage({ onNavigate }: HomePageProps) {
  const [quickTopic, setQuickTopic] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleQuickStart = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = quickTopic.trim();
    if (cleaned) {
      onNavigate('explain', cleaned);
    } else {
      onNavigate('dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Bar: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            AI Study Assistant
          </a>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#features"
              className="hover:text-sky-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#study-modes"
              className="hover:text-sky-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Study Modes
            </a>
            <a
              href="#workflow"
              className="hover:text-sky-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
            <button
              type="button"
              onClick={() => onNavigate('guide')}
              className="hover:text-sky-700 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Setup Guide
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Dashboard</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium text-slate-700">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-sky-700"
              >
                Features
              </a>
              <a
                href="#study-modes"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-sky-700"
              >
                Study Modes
              </a>
              <a
                href="#workflow"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-sky-700"
              >
                Workflow
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('guide');
                }}
                className="py-1.5 text-left hover:text-sky-700"
              >
                Setup Guide
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onNavigate('dashboard');
                }}
                className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="top">
        {/* Hero Section: Balanced 2-Column Split */}
        <section className="border-b border-slate-200 bg-gradient-to-b from-sky-50/60 to-white">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
              {/* Left Column */}
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-xs font-medium tracking-wide text-sky-700">
                  College Study Platform · Powered by Gemini
                </p>

                <h1
                  className="mt-3 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.12]"
                  style={{ textWrap: 'balance' }}
                >
                  Understand tough college topics in plain language.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  Ask questions in an interactive AI tutor chat, turn textbook chapters into clean
                  revision notes, summarize dense readings, and test yourself with practice quizzes.
                </p>

                <form onSubmit={handleQuickStart} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <label htmlFor="hero-topic-input" className="sr-only">
                    Enter a study topic
                  </label>
                  <input
                    id="hero-topic-input"
                    type="text"
                    value={quickTopic}
                    onChange={(e) => setQuickTopic(e.target.value)}
                    placeholder="Try “Cellular Respiration” or “Bayes’ Theorem”..."
                    className="h-12 flex-1 rounded-xl border border-slate-300 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-sky-600 px-6 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>{quickTopic.trim() ? 'Explain Topic' : 'Start Studying'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>

                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                  <span>Simple explanations</span>
                  <span aria-hidden="true">·</span>
                  <span>Short &amp; detailed notes</span>
                  <span aria-hidden="true">·</span>
                  <span>Instant MCQ quizzes</span>
                  <span aria-hidden="true">·</span>
                  <span>One-click copy</span>
                </div>
              </div>

              {/* Right Column: Editorial Study Desk Visual */}
              <div className="lg:col-span-6">
                <div className="relative h-64 sm:h-80 lg:h-full min-h-[320px] overflow-hidden rounded-2xl border border-sky-100 bg-sky-50">
                  {!imgError ? (
                    <img
                      src={HERO_IMAGE_PATH}
                      alt="Bright college study desk with open notebook, laptop, and neuroscience textbook"
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-sky-50 via-white to-sky-100 p-8 text-center">
                      <GraduationCap className="h-12 w-12 text-sky-600" aria-hidden="true" />
                      <p className="mt-3 font-display text-lg font-semibold text-slate-900">
                        AI Study Assistant Workspace
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        Topic explanations, notes, summaries, and practice quizzes in one place.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 4-Column Quick Capability Strip directly below Hero Split */}
            <div
              id="features"
              className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
              <button
                type="button"
                onClick={() => onNavigate('explain')}
                className="group flex flex-col items-start rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
              >
                <Lightbulb className="h-5 w-5 text-sky-600" aria-hidden="true" />
                <h2 className="mt-3 font-display text-base font-semibold text-slate-900 group-hover:text-sky-700">
                  Simple Explanations
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Break down hard concepts with everyday analogies and key exam points.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('notes')}
                className="group flex flex-col items-start rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
              >
                <BookOpen className="h-5 w-5 text-sky-600" aria-hidden="true" />
                <h2 className="mt-3 font-display text-base font-semibold text-slate-900 group-hover:text-sky-700">
                  Short &amp; Detailed Notes
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Switch between quick revision bullets and thorough lecture outlines.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('summarize')}
                className="group flex flex-col items-start rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
              >
                <FileText className="h-5 w-5 text-sky-600" aria-hidden="true" />
                <h2 className="mt-3 font-display text-base font-semibold text-slate-900 group-hover:text-sky-700">
                  Material Summarizer
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Paste long chapters or articles and extract core takeaways in seconds.
                </p>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="group flex flex-col items-start rounded-xl border border-slate-200 bg-white p-5 text-left hover:border-sky-300 hover:bg-sky-50/40 transition-colors"
              >
                <CheckSquare className="h-5 w-5 text-sky-600" aria-hidden="true" />
                <h2 className="mt-3 font-display text-base font-semibold text-slate-900 group-hover:text-sky-700">
                  Practice Quizzes
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Generate multiple-choice questions, check your score, and review explanations.
                </p>
              </button>
            </div>
          </div>
        </section>

        {/* Study Modes Showcase */}
        <section id="study-modes" className="border-b border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Five focused tools in one calm student dashboard
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Everything you need to go from confused on page one to confident on exam day—without
                cluttered menus or distractions.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-6">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Tool 01</span>
                    <span>Interactive Tutor</span>
                  </div>
                  <h3 className="mt-3 flex items-center gap-2 font-display text-lg font-semibold text-slate-900">
                    <MessageSquare className="h-5 w-5 text-sky-600" aria-hidden="true" />
                    <span>AI Chat Assistant</span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Ask follow-up questions in real time, set your current course subject, and copy
                    helpful answers directly into your notebook.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('chat')}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800 whitespace-nowrap"
                >
                  <span>Open AI Chat</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-6">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Tool 02</span>
                    <span>Clarity First</span>
                  </div>
                  <h3 className="mt-3 flex items-center gap-2 font-display text-lg font-semibold text-slate-900">
                    <Lightbulb className="h-5 w-5 text-sky-600" aria-hidden="true" />
                    <span>Simple Topic Explainer</span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Pick Beginner, College Intro, or Exam Revision depth. Get a plain-English
                    explanation, real-world analogy, and common pitfalls to avoid.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('explain')}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800 whitespace-nowrap"
                >
                  <span>Explain a Topic</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-6">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Tool 03</span>
                    <span>Exam Ready</span>
                  </div>
                  <h3 className="mt-3 flex items-center gap-2 font-display text-lg font-semibold text-slate-900">
                    <BookOpen className="h-5 w-5 text-sky-600" aria-hidden="true" />
                    <span>Study Notes Generator</span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Generate concise short notes or comprehensive detailed notes with glossary terms,
                    ready to copy or download as Markdown.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('notes')}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800 whitespace-nowrap"
                >
                  <span>Create Notes</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-6">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Tool 04</span>
                    <span>Fast Reading</span>
                  </div>
                  <h3 className="mt-3 flex items-center gap-2 font-display text-lg font-semibold text-slate-900">
                    <FileText className="h-5 w-5 text-sky-600" aria-hidden="true" />
                    <span>Lecture Summarizer</span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Paste dense articles or lecture transcripts to condense them into clear bullet
                    takeaways and essential definitions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('summarize')}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800 whitespace-nowrap"
                >
                  <span>Summarize Material</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-6">
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Tool 05</span>
                    <span>Active Recall</span>
                  </div>
                  <h3 className="mt-3 flex items-center gap-2 font-display text-lg font-semibold text-slate-900">
                    <CheckSquare className="h-5 w-5 text-sky-600" aria-hidden="true" />
                    <span>Multiple-Choice Quizzer</span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Test yourself with 3 to 10 custom MCQs, view your score breakdown immediately,
                    and copy the quiz &amp; answer key for review.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('quiz')}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800 whitespace-nowrap"
                >
                  <span>Take a Quiz</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-sky-200 bg-sky-50/70 p-6">
                <div>
                  <div className="flex items-center justify-between text-xs text-sky-700">
                    <span>Beginner Friendly</span>
                    <span>Project Docs</span>
                  </div>
                  <h3 className="mt-3 flex items-center gap-2 font-display text-lg font-semibold text-slate-900">
                    <GraduationCap className="h-5 w-5 text-sky-600" aria-hidden="true" />
                    <span>File Map &amp; Local Setup</span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    New to coding? View where every file lives in this project and follow plain
                    step-by-step instructions to run it on your own computer.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('guide')}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 hover:text-sky-800 whitespace-nowrap"
                >
                  <span>View Setup Guide</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Step Workflow Section */}
        <section id="workflow" className="bg-slate-50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Built for real college study sessions
                </h2>
                <p className="mt-3 text-base leading-relaxed text-slate-600">
                  Move smoothly from understanding a new chapter to checking what you remember. Your
                  recent sessions are saved automatically in your browser so you can copy notes
                  anytime.
                </p>
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard')}
                    className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-700 transition-colors whitespace-nowrap"
                  >
                    <span>Launch Student Dashboard</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <span className="font-mono text-xs font-semibold text-sky-700">01. Input</span>
                  <h3 className="mt-2 font-display text-base font-semibold text-slate-900">
                    Ask or Paste Text
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Type any subject topic or paste your lecture slides and textbook excerpts.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <span className="font-mono text-xs font-semibold text-sky-700">02. Learn</span>
                  <h3 className="mt-2 font-display text-base font-semibold text-slate-900">
                    Study Your Way
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Generate simple explanations, short/detailed notes, or clean bullet summaries.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <span className="font-mono text-xs font-semibold text-sky-700">03. Verify</span>
                  <h3 className="mt-2 font-display text-base font-semibold text-slate-900">
                    Quiz &amp; Copy
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    Check your knowledge with practice MCQs and copy answers with one click.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="text-sm text-slate-600">
            <span className="font-display font-semibold text-slate-900">AI Study Assistant</span>
            <span className="mx-2 text-slate-300">·</span>
            <span>College Learning &amp; Exam Preparation Platform</span>
          </div>
          <div className="flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hover:text-sky-700 whitespace-nowrap"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="hover:text-sky-700 whitespace-nowrap"
            >
              Practice Quiz
            </button>
            <button
              type="button"
              onClick={() => onNavigate('guide')}
              className="hover:text-sky-700 whitespace-nowrap"
            >
              Local Setup
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
